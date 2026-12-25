import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import SearchBar from "./SearchBar";

function CurrentUrl() {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
}

const renderAt = (route) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <SearchBar />
      <CurrentUrl />
    </MemoryRouter>,
  );

describe("SearchBar", () => {
  it("puts the trimmed query in the home page URL, from any page", async () => {
    const user = userEvent.setup();
    renderAt("/saved");

    await user.type(screen.getByRole("searchbox"), "  supreme court ");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByRole("status")).toHaveTextContent("/?q=supreme+court");
  });

  it("shows the search that is already active", () => {
    renderAt("/?q=climate");
    expect(screen.getByRole("searchbox")).toHaveValue("climate");
  });

  it("takes focus when / is pressed, but still lets you type one", async () => {
    const user = userEvent.setup();
    renderAt("/");

    await user.keyboard("/");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(screen.getByRole("searchbox")).toHaveValue("");
    await user.keyboard("9/11");
    expect(screen.getByRole("searchbox")).toHaveValue("9/11");
  });
});
