import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import ArticleItem from "./ArticleItem";
import { renderWithProviders, sampleArticle } from "../test/test-utils";

describe("ArticleItem", () => {
  it("renders the headline as an external link", () => {
    renderWithProviders(<ArticleItem article={sampleArticle} />);
    const headline = screen.getByRole("link", { name: sampleArticle.title });
    expect(headline).toHaveAttribute("href", sampleArticle.url);
    expect(headline).toHaveAttribute("target", "_blank");
  });

  it("falls back to the URL domain when no source name is stored", () => {
    renderWithProviders(<ArticleItem article={sampleArticle} />);
    expect(screen.getByText("npr.org")).toBeInTheDocument();
  });

  it("prefers the stored source name over the URL domain", () => {
    renderWithProviders(
      <ArticleItem
        article={{
          ...sampleArticle,
          source: "NPR",
          url: "https://news.google.com/rss/articles/abc",
        }}
      />,
    );
    expect(screen.getByText("NPR")).toBeInTheDocument();
    expect(screen.queryByText(/news\.google\.com/)).not.toBeInTheDocument();
  });

  it("shows only the day when a feed gives no time", () => {
    renderWithProviders(
      <ArticleItem
        article={{ ...sampleArticle, published: "2026-07-03T00:00:00.000Z" }}
      />,
    );
    expect(screen.getByText("Jul 3")).toBeInTheDocument();
  });

  it("bookmarks and un-bookmarks as a guest without any network", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ArticleItem article={sampleArticle} />);
    const button = screen.getByRole("button", {
      name: `Save “${sampleArticle.title}”`,
    });

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
  });
});
