import { describe, expect, it } from "vitest";
import { fireEvent } from "@testing-library/react";
import Story from "./Story";
import { renderWithProviders } from "../test/test-utils";

const article = (n, image) => ({
  title: `Senate passes bill number ${n}`,
  url: `https://example.com/${n}`,
  source: "NPR",
  published: null,
  image,
});
const story = (neutral) => ({
  id: "s",
  title: "Senate bill",
  outletCount: 2,
  latest: null,
  lanes: { liberal: [], neutral, conservative: [] },
});
const shown = (container) =>
  [...container.querySelectorAll(".photo img")].map((img) => img.src);
const A = "https://example.com/a.jpg";
const B = "https://example.com/b.jpg";

describe("Story pictures", () => {
  it("shows a thumbnail in stories below the lead", () => {
    const { container } = renderWithProviders(
      <Story story={story([article(1, A)])} />,
    );
    expect(shown(container)).toEqual([A]);
  });

  it("shows each picture of the lead story once", () => {
    const { container } = renderWithProviders(
      <Story lead story={story([article(1, A), article(2, B)])} />,
    );
    expect(shown(container)).toEqual([A, B]);
  });

  it("moves on to the next picture when the large one fails", () => {
    const { container } = renderWithProviders(
      <Story lead story={story([article(1, A), article(2, B)])} />,
    );
    fireEvent.error(container.querySelector(".story-lane > .photo img"));
    expect(container.querySelector(".story-lane > .photo img").src).toBe(B);
  });
});
