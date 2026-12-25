import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import config from "../config";
import { sampleArticle } from "../test/test-utils";

// Stands in for Google's script: a plain button that hands over a token.
const google = vi.hoisted(() => ({ fails: false }));
vi.mock("../services/google-sign-in", () => ({
  renderGoogleButton: async (element, { onCredential }) => {
    if (google.fails) throw new Error("blocked");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Continue with Google";
    button.onclick = () => onCredential("google-token");
    element.replaceChildren(button);
  },
}));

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

describe("privacy page", () => {
  it.each(["/login", "/register"])("is linked from %s", async (route) => {
    const user = userEvent.setup();
    renderApp(route);
    await user.click(
      screen.getByRole("link", { name: "What Newsful stores about you" }),
    );
    expect(
      screen.getByRole("heading", { name: "Privacy", level: 1 }),
    ).toBeInTheDocument();
  });
});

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

describe("Google sign-in", () => {
  let googleReplies;
  const googleRequests = () =>
    fetch.mock.calls
      .filter(([url]) => String(url).endsWith("/auth/google"))
      .map(([, { body }]) => JSON.parse(body));

  beforeEach(() => {
    google.fails = false;
    googleReplies = [];
    vi.spyOn(config, "GOOGLE_CLIENT_ID", "get").mockReturnValue("client-id");
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        const path = String(url).replace(config.API_ENDPOINT, "");
        if (path === "/auth/google") return googleReplies.shift();
        if (path === "/saved-articles") return reply([]);
        if (path === "/stories") return reply({ stories: [] });
        return reply({ liberal: [], conservative: [], neutral: [] });
      }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each(["/login", "/register"])("signs in from %s", async (route) => {
    const user = userEvent.setup();
    googleReplies = [reply(session, 201)];
    renderApp(route);
    await user.click(
      await screen.findByRole("button", { name: "Continue with Google" }),
    );
    await screen.findByRole("heading", { name: /same story, three ways/i });
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expect(googleRequests()).toEqual([{ credential: "google-token" }]);
  });

  it("asks for the password once when the address has an account", async () => {
    const user = userEvent.setup();
    googleReplies = [
      reply(
        { error: "Taken", code: "password_required", email: "a@b.test" },
        409,
      ),
      reply({ error: "Incorrect password" }, 401),
      reply(session),
    ];
    renderApp("/register");
    await user.click(
      await screen.findByRole("button", { name: "Continue with Google" }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "a@b.test already has a Newsful account",
    );
    expect(screen.getByLabelText("Email")).toHaveValue("a@b.test");

    const connect = screen.getByRole("button", { name: "Connect Google" });
    await user.type(screen.getByLabelText("Password"), "Wrong-one1");
    await user.click(connect);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Incorrect password",
    );
    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "Passw0rd!");
    await user.click(connect);

    await screen.findByRole("heading", { name: /same story, three ways/i });
    expect(googleRequests().at(-1)).toEqual({
      credential: "google-token",
      password: "Passw0rd!",
    });
  });

  it("goes back to the normal form on cancel", async () => {
    const user = userEvent.setup();
    googleReplies = [
      reply({ code: "password_required", email: "a@b.test" }, 409),
    ];
    renderApp("/login");
    await user.click(
      await screen.findByRole("button", { name: "Continue with Google" }),
    );
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(
      await screen.findByRole("button", { name: "Continue with Google" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
  });

  it("leaves the email form usable when Google's script is blocked", async () => {
    google.fails = true;
    renderApp("/login");
    expect(
      await screen.findByText(/google sign-in couldn.t load/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("shows no Google button until it is set up", () => {
    vi.spyOn(config, "GOOGLE_CLIENT_ID", "get").mockReturnValue("");
    renderApp("/login");
    expect(screen.queryByText("or use your email")).not.toBeInTheDocument();
  });
});
