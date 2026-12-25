import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import LaneFeed from "../components/LaneFeed";
import Loading from "../components/Loading";
import Notice from "../components/Notice";
import Page from "../components/Page";
import StoryDesk from "../components/StoryDesk";
import { fetchNews, fetchStories, mentions } from "../services/news-api";
import { LANES } from "../services/outlets";
import "./HomePage.css";

const LOADING = { status: "loading", data: null, error: null };

// Runs `load(signal)` whenever `key` changes, and again on retry().
function useRequest(load, key) {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const abortController = new AbortController();
    setState(LOADING);
    load(abortController.signal)
      .then((data) => setState({ status: "ready", data, error: null }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({ status: "error", data: null, error });
      });
    return () => abortController.abort();
    // `load` is a fresh closure every render; `key` says when it matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  return { ...state, retry: () => setAttempt((count) => count + 1) };
}

function Key() {
  return (
    <ul className="key">
      {LANES.map((lane) => (
        <li key={lane.id} data-lane={lane.id}>
          <b>{lane.label}</b> {lane.outlets.length} outlets
        </li>
      ))}
    </ul>
  );
}

function Masthead() {
  return (
    <div className="masthead">
      <h1>
        Same story, <span className="three-ways">three ways.</span>
      </h1>
      <div className="masthead-notes">
        <p>Today’s news as each side headlines it.</p>
        <Key />
      </div>
    </div>
  );
}

function SearchHead({ query, onClear }) {
  return (
    <div className="masthead masthead-search">
      <h1 data-long={query.length > 16 || undefined}>“{query}”</h1>
      <button type="button" className="button" onClick={onClear}>
        Back to today’s stories
      </button>
    </div>
  );
}

export default function HomePage() {
  // The search lives in the URL so results can be shared, bookmarked, and
  // undone with the back button.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const news = useRequest(
    (signal) => fetchNews(query || undefined, signal),
    query,
  );
  const stories = useRequest(fetchStories, "stories");

  // During a search, keep the matched stories with a headline that names it.
  const shownStories = useMemo(() => {
    const all = stories.data?.stories ?? [];
    if (!query) return all;
    return all.filter(({ lanes }) =>
      Object.values(lanes)
        .flat()
        .some(({ title }) => mentions(title, query)),
    );
  }, [stories.data, query]);

  // The API answers a search with no results at all with a 502.
  const nothingFound = Boolean(query) && news.error?.status === 502;

  return (
    <Page title={query ? `“${query}”` : undefined}>
      {query ? (
        <SearchHead query={query} onClear={() => setSearchParams({})} />
      ) : (
        <Masthead />
      )}

      {stories.status === "loading" && !query && (
        <Loading>Matching today’s stories…</Loading>
      )}
      {stories.status === "error" && !query && (
        <Notice
          title="Matched stories aren’t available right now"
          action="Try again"
          onAction={stories.retry}
        >
          The latest headlines from each side are below.
        </Notice>
      )}
      {shownStories.length > 0 && (
        <StoryDesk
          key={query}
          stories={shownStories}
          totalOutlets={stories.data.outlets}
          totalHeadlines={query ? undefined : stories.data.headlines}
          heading={
            query
              ? `Matched stories about “${query}”`
              : `${shownStories.length} ${
                  shownStories.length === 1 ? "story" : "stories"
                } the sides have in common`
          }
        />
      )}

      <section className="feed" aria-labelledby="feed-heading">
        <div className="section-header">
          <h2 id="feed-heading">
            {query ? "Headlines from each side" : "Latest from each side"}
          </h2>
          {!query && (
            <p>
              The newest headlines, whether or not the other sides ran the
              story.
            </p>
          )}
        </div>
        {news.status === "loading" && (
          <Loading>
            {query
              ? `Searching every side for “${query}”…`
              : "Loading headlines…"}
          </Loading>
        )}
        {news.status === "error" && (
          <Notice
            role="alert"
            title={
              nothingFound
                ? `Nothing came back for “${query}”`
                : "Couldn’t load the news"
            }
            action="Try again"
            onAction={news.retry}
          >
            {nothingFound
              ? "Try fewer or simpler words. If other searches come up empty too, the feeds may be down for a moment."
              : "The connection or the news feeds may be down. Your saved articles still work."}
          </Notice>
        )}
        {news.status === "ready" && <LaneFeed news={news.data} query={query} />}
      </section>
    </Page>
  );
}
