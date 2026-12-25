import { LANES } from "../services/outlets";
import { exactTime, isDateOnly } from "../services/time";
import "./StoryTimeline.css";

const MIN_RANGE_MS = 10 * 60 * 1000;

// When each headline ran, one track per side. Feeds that give only a date
// can't be placed, so they're left out.
export default function StoryTimeline({ lanes }) {
  const points = LANES.flatMap(({ id }) =>
    lanes[id]
      .filter(({ published }) => published && !isDateOnly(published))
      .map((article) => ({
        lane: id,
        source: article.source,
        published: article.published,
        time: Date.parse(article.published),
      })),
  )
    .filter(({ time }) => !Number.isNaN(time))
    .sort((a, b) => a.time - b.time);

  const first = points[0];
  const last = points.at(-1);
  if (points.length < 2 || last.time - first.time < MIN_RANGE_MS) return null;

  const position = (time) =>
    `${((time - first.time) / (last.time - first.time)) * 100}%`;

  return (
    <div className="timeline">
      <div className="timeline-tracks" aria-hidden="true">
        {LANES.map(({ id }) => (
          <div className="timeline-track" data-lane={id} key={id}>
            {points
              .filter(({ lane }) => lane === id)
              .map(({ source, published, time }) => (
                <span
                  key={source}
                  className="timeline-dot"
                  style={{ left: position(time) }}
                  title={`${source}, ${exactTime(published)}`}
                />
              ))}
          </div>
        ))}
      </div>
      <dl className="timeline-ends">
        <div>
          <dt>Earliest here</dt>
          <dd>
            {first.source}, {exactTime(first.published)}
          </dd>
        </div>
        <div>
          <dt>Latest here</dt>
          <dd>
            {last.source}, {exactTime(last.published)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
