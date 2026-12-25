import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "./HomePage";
import { renderWithProviders } from "../test/test-utils";

const laneArticle = (lane, source, extra) => ({
  title: `Top story from ${source}`,
  url: `https://news.google.com/rss/articles/${lane}-story`,
  image: null,
  source,
  published: "2026-07-03T04:12:11.000Z",
  lane,
  ...extra,
});

const news = {
  liberal: [laneArticle("liberal", "MSNBC")],
  conservative: [laneArticle("conservative", "Fox News")],
  neutral: [laneArticle("neutral", "NPR")],
};

const headline = (title, slug, source) => ({
  title,
  url: `https://example.com/${slug}`,
  source,
});

const stories = {
  outlets: 34,
  headlines: 1200,
  stories: [
    {
      id: "abc",
      title: "House elects a new leader",
      outletCount: 5,
      missingLanes: ["conservative"],
      lanes: {
        liberal: [
          headline("Liberal take on the new leader", "liberal", "HuffPost"),
        ],
        neutral: [headline("Neutral take on the new leader", "neutral", "AP")],
        conservative: [],
      },
    },
    {
      id: "def",
      title: "Storm closes airports",
      outletCount: 4,
      missingLanes: [],
      latest: "2026-07-03T04:12:11.000Z",
      lanes: {
        liberal: [
          headline("Storm closes airports across the east", "s1", "CNN"),
          headline("Airports closed as storm hits", "s2", "Axios"),
        ],
        neutral: [headline("Storm closes airports", "s3", "Reuters")],
        conservative: [
          headline("Travel chaos as storm closes airports", "s4", "Fox News"),
        ],
      },
    },
  ],
};

const ok = (body) =>
  Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
const failed = (status) => Promise.resolve({ ok: false, status });

// Answers /stories and /news separately; pass functions to override either.
const serve = ({
  onStories = () => ok(stories),
  onNews = () => ok(news),
} = {}) =>
  fetch.mockImplementation((url) =>
    String(url).includes("/stories") ? onStories() : onNews(),
  );

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  serve();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HomePage", () => {
  it("shows the latest from every side without requiring a login", async () => {
    renderWithProviders(<HomePage />);
    for (const source of ["MSNBC", "NPR", "Fox News"]) {
      expect(
        await screen.findByRole("link", { name: `Top story from ${source}` }),
      ).toBeInTheDocument();
    }
    for (const name of ["Liberal", "Neutral", "Conservative"]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/news$/),
      expect.anything(),
    );
  });

  it("offers a retry that recovers when the news API is down", async () => {
    const user = userEvent.setup();
    serve({ onNews: () => Promise.reject(new Error("network down")) });
    renderWithProviders(<HomePage />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/couldn.t load the news/i);

    serve();
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(
      await screen.findByRole("link", { name: "Top story from NPR" }),
    ).toBeInTheDocument();
  });

  it("leaves out broken headlines", async () => {
    const broken = laneArticle("liberal", "MS NOW", { title: "- MS NOW" });
    serve({ onNews: () => ok({ ...news, liberal: [broken] }) });
    renderWithProviders(<HomePage />);
    expect(
      await screen.findByText("No liberal headlines right now."),
    ).toBeInTheDocument();
  });
});

describe("matched stories", () => {
  const findStory = async (name) =>
    (await screen.findByRole("heading", { name, level: 3 })).closest("article");

  it("sets each side's headlines next to each other and flags a gap", async () => {
    renderWithProviders(<HomePage />);
    const story = within(await findStory("House elects a new leader"));
    expect(
      story.getByRole("link", { name: "Liberal take on the new leader" }),
    ).toHaveAttribute("href", "https://example.com/liberal");
    expect(
      story.getByRole("link", { name: "Neutral take on the new leader" }),
    ).toBeInTheDocument();
    expect(
      story.getByText(/none of the 11 conservative outlets/i),
    ).toBeInTheDocument();
  });

  it("opens the other headlines of a story on request", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);
    const story = within(await findStory("Storm closes airports"));
    const second = { name: "Airports closed as storm hits" };
    expect(story.queryByRole("link", second)).not.toBeInTheDocument();

    const toggle = story.getByRole("button", { name: "Show all 4 headlines" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(story.getByRole("link", second)).toBeInTheDocument();
  });

  it("bookmarks a headline straight from a story", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);
    const story = within(await findStory("House elects a new leader"));
    await user.click(
      story.getByRole("button", {
        name: "Save “Liberal take on the new leader”",
      }),
    );
    expect(screen.getByRole("link", { name: "Saved 1" })).toBeInTheDocument();
  });

  it("can put the newest story first", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<HomePage />);
    await findStory("Storm closes airports");
    const firstTitle = () =>
      container.querySelector(".story-title").textContent;
    // Sorting needs more than two stories to be worth offering.
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(firstTitle()).toBe("House elects a new leader");

    serve({
      onStories: () =>
        ok({
          ...stories,
          stories: [
            ...stories.stories,
            { ...stories.stories[0], id: "ghi", title: "A third story" },
          ],
        }),
    });
    renderWithProviders(<HomePage />);
    await user.click(await screen.findByRole("radio", { name: "Newest" }));
    const second = document.querySelectorAll(".story-desk")[1];
    expect(second.querySelector(".story-title")).toHaveTextContent(
      "Storm closes airports",
    );
  });

  it("still shows the latest headlines when matching is down", async () => {
    serve({ onStories: () => failed(502) });
    renderWithProviders(<HomePage />);
    expect(
      await screen.findByText(/matched stories aren.t available/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: "Top story from NPR" }),
    ).toBeInTheDocument();
  });
});

describe("search", () => {
  it("runs from the URL so results can be shared", async () => {
    renderWithProviders(<HomePage />, { route: "/?q=climate" });
    await screen.findByRole("link", { name: "Top story from NPR" });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/news\?q=climate$/),
      expect.anything(),
    );
    expect(
      screen.getByRole("heading", { name: /climate/, level: 1 }),
    ).toBeInTheDocument();
    expect(document.title).toBe("“climate” · Newsful");
  });

  it("keeps only the matched stories that mention the search", async () => {
    renderWithProviders(<HomePage />, { route: "/?q=storm" });
    expect(
      await screen.findByRole("heading", { name: "Storm closes airports" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "House elects a new leader" }),
    ).not.toBeInTheDocument();
  });

  it("puts headlines that name the topic ahead of loose matches", async () => {
    const neutral = [
      laneArticle("neutral", "NPR", { title: "Loose match" }),
      laneArticle("neutral", "NPR", {
        title: "Climate talks begin",
        url: "https://example.com/climate",
      }),
    ];
    serve({ onNews: () => ok({ ...news, neutral }) });
    renderWithProviders(<HomePage />, { route: "/?q=climate" });
    const column = within(
      await screen.findByRole("region", { name: "Neutral" }),
    );
    expect(column.getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Climate talks begin",
      "Loose match",
    ]);
  });

  it("says nothing was found instead of blaming the connection", async () => {
    serve({ onNews: () => failed(502) });
    renderWithProviders(<HomePage />, { route: "/?q=zzqqxx" });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Nothing came back for “zzqqxx”",
    );
  });
});
