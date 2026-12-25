import { describe, expect, it } from "vitest";
import { cleanTitle, mentions } from "./news-api";
import { laneForArticle, LANES } from "./outlets";

describe("cleanTitle", () => {
  it("drops titles that are only the outlet's name", () => {
    expect(cleanTitle("- MS NOW", "MS NOW")).toBeNull();
    expect(cleanTitle("MS NOW", "MS NOW")).toBeNull();
  });

  it("drops dated episode listings", () => {
    expect(cleanTitle("Morning Joe – 12/24/26", "MS NOW")).toBeNull();
    expect(cleanTitle("Monday’s Mini-Report, 12.7.26", "MS NOW")).toBeNull();
  });

  it("removes a leftover source suffix and keeps the rest", () => {
    expect(cleanTitle("Senate votes - CNN", "CNN")).toBe("Senate votes");
    expect(cleanTitle("Trump-Xi truce extended", "BBC")).toBe(
      "Trump-Xi truce extended",
    );
  });
});

describe("mentions", () => {
  it("needs every search word, in any order and case", () => {
    expect(mentions("Court blocks Supreme decision", "supreme court")).toBe(
      true,
    );
    expect(mentions("Court blocks decision", "supreme court")).toBe(false);
  });
});

describe("laneForArticle", () => {
  it("places every outlet by name, even behind a Google News link", () => {
    for (const { id, outlets } of LANES) {
      for (const [source] of outlets) {
        expect(
          laneForArticle({ source, url: "https://news.google.com/rss/a" }),
        ).toBe(id);
      }
    }
  });

  it("falls back to the domain, then to neutral", () => {
    expect(laneForArticle({ url: "https://www.foxnews.com/a" })).toBe(
      "conservative",
    );
    expect(laneForArticle({ url: "https://example.com/cnn.com" })).toBe(
      "neutral",
    );
  });
});
