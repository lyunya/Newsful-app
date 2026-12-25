import { useState } from "react";
import { useSavedArticles } from "../context/SavedArticlesContext";
import "./BookmarkButton.css";

export default function BookmarkButton({ article }) {
  const { isSaved, toggleSave } = useSavedArticles();
  const [failed, setFailed] = useState(false);
  const saved = isSaved(article.url);

  const handleToggle = async () => {
    setFailed(false);
    try {
      await toggleSave(article);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <button
        type="button"
        className="bookmark-button"
        onClick={handleToggle}
        aria-pressed={saved}
        aria-label={`Save “${article.title}”`}
        title={saved ? "Remove from saved" : "Save"}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          aria-hidden="true"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M6 3h12v18l-6-4.5L6 21z" />
        </svg>
      </button>
      {failed && (
        <span className="bookmark-error" role="alert">
          Couldn’t update your saved list. Try again.
        </span>
      )}
    </>
  );
}
