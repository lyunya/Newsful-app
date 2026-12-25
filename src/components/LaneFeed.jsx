import { useState } from "react";
import { mentions } from "../services/news-api";
import { LANES } from "../services/outlets";
import ArticleItem from "./ArticleItem";
import "./LaneFeed.css";

const INITIAL_COUNT = 7;

function ArticleList({ articles, leadPhoto }) {
  return (
    <ul className="feed-list">
      {articles.map((article, i) => (
        <li key={article.url}>
          <ArticleItem
            article={article}
            photo={
              article.image
                ? leadPhoto && i === 0
                  ? "top"
                  : "side"
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}

function FeedColumn({ lane, articles, query, active }) {
  const [showAll, setShowAll] = useState(false);
  const label = lane.label.toLowerCase();

  // Search matches whole articles, so headlines that actually name the topic
  // go first and the rest are kept apart.
  const named = query
    ? articles.filter(({ title }) => mentions(title, query))
    : [];
  const rest = query
    ? articles.filter((article) => !named.includes(article))
    : // Open with a picture when there is one near the top.
      articles.toSorted((a, b) => {
        const lead = articles.slice(0, 4).find(({ image }) => image);
        return (b === lead) - (a === lead);
      });
  const visibleRest = showAll
    ? rest
    : rest.slice(0, Math.max(3, INITIAL_COUNT - named.length));
  const hidden = rest.length - visibleRest.length;

  return (
    <section
      className="feed-column"
      data-lane={lane.id}
      data-active={active}
      aria-labelledby={`feed-${lane.id}`}
    >
      <h3 className="lane-label" id={`feed-${lane.id}`}>
        {lane.label}
      </h3>
      {articles.length > 0 && (
        <p className="feed-sources">
          From{" "}
          {[...new Set(articles.map(({ source }) => source))].join(" and ")}
        </p>
      )}
      {articles.length === 0 && (
        <p className="feed-note">
          {query
            ? `No ${label} headlines for “${query}”.`
            : `No ${label} headlines right now.`}
        </p>
      )}
      {named.length > 0 && <ArticleList articles={named} />}
      {query && articles.length > 0 && rest.length > 0 && (
        <p className="feed-note">
          {named.length > 0
            ? "Related, without the search words in the headline:"
            : `No ${label} headline uses these words. Related:`}
        </p>
      )}
      <ArticleList articles={visibleRest} leadPhoto={!query} />
      {hidden > 0 && (
        <button
          type="button"
          className="button"
          onClick={() => setShowAll(true)}
        >
          Show {hidden} more {label}
        </button>
      )}
    </section>
  );
}

// The latest headlines, one column per side. Small screens show one side at
// a time and switch between them.
export default function LaneFeed({ news, query }) {
  const [activeLane, setActiveLane] = useState("neutral");

  return (
    <>
      <div className="feed-switch" role="group" aria-label="Side to show">
        {LANES.map((lane) => (
          <button
            key={lane.id}
            type="button"
            data-lane={lane.id}
            aria-pressed={activeLane === lane.id}
            onClick={() => setActiveLane(lane.id)}
          >
            {lane.label}
          </button>
        ))}
      </div>
      <div className="feed-columns">
        {LANES.map((lane) => (
          <FeedColumn
            key={`${lane.id}-${query}`}
            lane={lane}
            articles={news[lane.id]}
            query={query}
            active={activeLane === lane.id}
          />
        ))}
      </div>
    </>
  );
}
