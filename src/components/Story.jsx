import { useId, useState } from "react";
import { LANES } from "../services/outlets";
import { timeAgo } from "../services/time";
import ArticleItem from "./ArticleItem";
import Photo from "./Photo";
import PlateMark from "./PlateMark";
import StoryTimeline from "./StoryTimeline";
import "./Story.css";

// Stands in for a missing photo: which of this side's outlets are quoted.
function OutletTile({ lane, articles }) {
  const names = [...new Set(articles.map(({ source }) => source))].filter(
    Boolean,
  );
  if (names.length === 0) return null;
  return (
    <div className="outlet-tile" data-lane={lane.id} aria-hidden="true">
      {names.map((name) => (
        <span key={name}>{name}</span>
      ))}
    </div>
  );
}

// One tick per outlet Newsful reads, filled for those on this story.
function OutletTicks({ count, total }) {
  return (
    <span className="outlet-ticks" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} data-on={i < count || undefined} />
      ))}
    </span>
  );
}

function StoryMeta({ story, totalOutlets, lead }) {
  const updated = timeAgo(story.latest);
  return (
    <div className="story-meta">
      <PlateMark
        lanes={LANES.filter(({ id }) => story.lanes[id].length > 0).map(
          ({ id }) => id,
        )}
        size={lead ? 72 : 40}
      />
      {lead && totalOutlets > 0 && (
        <OutletTicks count={story.outletCount} total={totalOutlets} />
      )}
      <p>
        <span>
          <strong>{story.outletCount}</strong>
          {totalOutlets ? ` of ${totalOutlets}` : ""} outlets
        </span>
        {updated && <span>Latest {updated}</span>}
      </p>
    </div>
  );
}

function LaneColumn({ lane, story, limit, lead }) {
  const articles = story.lanes[lane.id];
  // The lead story opens each column with a large picture, moving on to the
  // next headline's if one fails to load. All others are thumbnails.
  const [broken, setBroken] = useState([]);
  const pictured =
    lead && articles.find(({ image }) => image && !broken.includes(image));

  return (
    <div className="story-lane" data-lane={lane.id}>
      <h4 className="lane-label">{lane.label}</h4>
      {lead && articles.length > 0 && (
        <Photo
          key={pictured?.image}
          article={pictured}
          lane={lane.id}
          onFail={() => setBroken((current) => [...current, pictured.image])}
          fallback={<OutletTile lane={lane} articles={articles} />}
        />
      )}
      {articles.length > 0 ? (
        <ul className="story-headlines">
          {articles.slice(0, limit).map((article) => (
            <li key={article.url}>
              <ArticleItem
                article={{ ...article, lane: lane.id }}
                photo={
                  article.image && article !== pictured ? "side" : undefined
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="story-missing">
          No match. None of the {lane.outlets.length} {lane.label.toLowerCase()}{" "}
          outlets we read had a headline we could tie to this story.
        </p>
      )}
    </div>
  );
}

// One event as each side headlines it. The lead story opens in full; the
// others start with each side's most typical headline and expand.
export default function Story({ story, totalOutlets, lead = false }) {
  const [open, setOpen] = useState(lead);
  const lanesId = useId();
  const headlineCount = LANES.reduce(
    (sum, { id }) => sum + story.lanes[id].length,
    0,
  );
  const canExpand = !lead && LANES.some(({ id }) => story.lanes[id].length > 1);

  return (
    <article className={lead ? "story story-lead" : "story"}>
      <header className="story-header">
        <h3 className="story-title">{story.title}</h3>
        <StoryMeta story={story} totalOutlets={totalOutlets} lead={lead} />
      </header>
      <div className="story-body" id={lanesId}>
        <div className="story-lanes">
          {LANES.map((lane) => (
            <LaneColumn
              key={lane.id}
              lane={lane}
              story={story}
              limit={open ? undefined : 1}
              lead={lead}
            />
          ))}
        </div>
        {open && <StoryTimeline lanes={story.lanes} />}
      </div>
      {canExpand && (
        <button
          type="button"
          className="button story-toggle"
          aria-expanded={open}
          aria-controls={lanesId}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? "Show fewer" : `Show all ${headlineCount} headlines`}
        </button>
      )}
    </article>
  );
}
