import { useMemo, useState } from "react";
import Story from "./Story";
import "./StoryDesk.css";

const INITIAL_COUNT = 6;

const SORTS = [
  { id: "covered", label: "Most covered" },
  { id: "newest", label: "Newest" },
];

function sortStories(stories, sort) {
  if (sort === "newest") {
    return stories.toSorted((a, b) =>
      (b.latest ?? "").localeCompare(a.latest ?? ""),
    );
  }
  // The API already puts the most widely covered first.
  return stories;
}

export default function StoryDesk({
  stories,
  totalOutlets,
  totalHeadlines,
  heading,
}) {
  const [sort, setSort] = useState("covered");
  const [showAll, setShowAll] = useState(false);
  const sorted = useMemo(() => sortStories(stories, sort), [stories, sort]);
  const visible = showAll ? sorted : sorted.slice(0, INITIAL_COUNT);

  return (
    <section className="story-desk" aria-labelledby="story-desk-heading">
      <div className="section-header">
        <div>
          <h2 id="story-desk-heading">{heading}</h2>
          {totalHeadlines > 0 && (
            <p>
              Matched from {totalHeadlines.toLocaleString("en")} headlines
              published in the last two days
            </p>
          )}
        </div>
        {stories.length > 2 && (
          <fieldset className="segmented">
            <legend className="visually-hidden">Sort stories</legend>
            {SORTS.map(({ id, label }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="story-sort"
                  value={id}
                  checked={sort === id}
                  onChange={() => setSort(id)}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        )}
      </div>

      {visible.map((story, i) => (
        <Story
          // The lead slot opens in full, so it gets its own identity.
          key={i === 0 ? `lead-${story.id}` : story.id}
          story={story}
          totalOutlets={totalOutlets}
          lead={i === 0}
        />
      ))}

      {!showAll && stories.length > INITIAL_COUNT && (
        <button
          type="button"
          className="button button-wide"
          onClick={() => setShowAll(true)}
        >
          Show {stories.length - INITIAL_COUNT} more stories
        </button>
      )}
    </section>
  );
}
