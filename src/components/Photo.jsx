import { useState } from "react";
import { pictureSources } from "../services/images";
import "./Photo.css";

// A story photo printed in its side's ink; full color on hover. `width` is
// how many pixels to ask the outlet for. Renders `fallback` when there is no
// picture, or once every address for it has failed.
export default function Photo({
  article,
  lane,
  width = 800,
  fallback = null,
  onFail,
}) {
  const [failed, setFailed] = useState([]);
  const sources = pictureSources(article?.image, width).filter(
    (src) => !failed.includes(src),
  );
  if (sources.length === 0) return fallback;

  return (
    <a
      className="photo"
      data-lane={lane}
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      aria-hidden="true"
    >
      <img
        src={sources[0]}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => {
          setFailed((current) => [...current, sources[0]]);
          if (sources.length === 1) onFail?.();
        }}
      />
    </a>
  );
}
