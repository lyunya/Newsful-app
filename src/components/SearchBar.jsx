import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./SearchBar.css";

const isTyping = (element) =>
  element?.closest?.("input, textarea, select, [contenteditable]");

// Lives in the header, so a search can start from any page. The query goes
// in the URL (/?q=…), which makes results shareable.
export default function SearchBar() {
  const [searchParams] = useSearchParams();
  const activeQuery = searchParams.get("q") ?? "";
  const [value, setValue] = useState(activeQuery);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Keep the box in step with the active search (back button, shared link).
  useEffect(() => {
    setValue(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isTyping(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const query = value.trim();
    if (!query) return;
    navigate(`/?${new URLSearchParams({ q: query })}`);
    inputRef.current?.blur();
  };

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search a topic, all sides at once"
        type="search"
        name="q"
        aria-label="Search news"
        aria-keyshortcuts="/"
        className="search-input"
        maxLength={100}
        required
      />
      <button type="submit" className="search-button">
        Search
      </button>
    </form>
  );
}
