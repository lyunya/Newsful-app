import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useSavedArticles } from "../context/SavedArticlesContext";
import PlateMark from "./PlateMark";
import SearchBar from "./SearchBar";
import "./Header.css";

export default function Header() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { savedArticles } = useSavedArticles();

  return (
    <header className="header">
      <a href="#main" className="skip-link">
        Skip to the news
      </a>
      <div className="header-inner">
        <Link to="/" className="brand">
          <PlateMark size={34} />
          Newsful
        </Link>

        <SearchBar />

        <nav className="main-nav" aria-label="Main">
          <NavLink to="/" className="nav-link" end>
            Today
          </NavLink>
          <NavLink to="/saved" className="nav-link">
            Saved
            {savedArticles.length > 0 && (
              <span className="saved-count">{savedArticles.length}</span>
            )}
          </NavLink>
          {user ? (
            <button
              type="button"
              className="nav-link"
              onClick={logout}
              title={`Logged in as ${user.email}`}
            >
              Log out
            </button>
          ) : (
            <NavLink to="/login" className="nav-link">
              Log in
            </NavLink>
          )}
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}
