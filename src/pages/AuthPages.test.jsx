import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import config from "../config";
import { sampleArticle } from "../test/test-utils";

const reply = (body, status = 200) =>
  Promise.resolve({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  });

const session = { authToken: "test-token", user: { id: 1, email: "a@b.test" } };

const renderApp = (route) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );

const fillIn = async (user) => {
  await user.type(screen.getByLabelText("Email"), "a@b.test");
  await user.type(screen.getByLabelText("Password"), "Passw0rd!");
};

describe("accounts", () => {
  let server; // the account's saved articles

  beforeEach(() => {
    server = [];
    vi.stubGlobal(
      "fetch",
      vi.fn((url, { method = "GET", body } = {}) => {
        const path = String(url).replace(config.API_ENDPOINT, "");
        if (path === "/auth/login" || path === "/users") return reply(session);
        if (path === "/saved-articles" && method === "POST") {
          const saved = { id: server.length + 1, ...JSON.parse(body) };
          server.push(saved);
          return reply(saved, 201);
        }
        if (path === "/saved-articles") return reply([...server]);
        if (path === "/stories") return reply({ stories: [] });
        return reply({ liberal: [], conservative: [], neutral: [] });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("logs in and moves this device's saved articles to the account", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      config.GUEST_SAVES_KEY,
      JSON.stringify([sampleArticle]),
    );
    renderApp("/login");
    await fillIn(user);
    await user.click(screen.getByRole("button", { name: "Log in" }));

    // A successful login lands on the home page.
    await screen.findByRole("heading", { name: /same story, three ways/i });
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    await waitFor(() => expect(server).toHaveLength(1));
    expect(server[0].url).toBe(sampleArticle.url);
    expect(window.localStorage.getItem(config.GUEST_SAVES_KEY)).toBeNull();
    expect(
      await screen.findByRole("link", { name: "Saved 1" }),
    ).toBeInTheDocument();
  });

  it("registers and logs straight in", async () => {
    const user = userEvent.setup();
    renderApp("/register");
    await fillIn(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await screen.findByRole("heading", { name: /same story, three ways/i });
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("shows the server's reason when a login fails", async () => {
    const user = userEvent.setup();
    fetch.mockImplementation(() =>
      reply({ error: "Incorrect email or password" }, 401),
    );
    renderApp("/login");
    await fillIn(user);
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Incorrect email or password",
    );
  });

  it("can show the password being typed", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
  });
});
