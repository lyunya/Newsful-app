import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GoogleButton from "./GoogleButton";
import Page from "./Page";
import "./AuthForm.css";

// Shared shell for the login and register pages. Accounts are optional —
// they only exist to sync saved articles across devices.
export default function AuthForm({
  title,
  submitLabel,
  onSubmit,
  footer,
  hint,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Google's token while we wait for the password of an existing account with
  // the same address.
  const [googleToken, setGoogleToken] = useState(null);
  const passwordInput = useRef(null);
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const run = async (logIn) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await logIn();
      navigate("/");
    } catch (err) {
      if (err.code === "password_required") throw err;
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    run(() =>
      googleToken
        ? loginWithGoogle({ credential: googleToken, password })
        : onSubmit({ email: email.trim(), password }),
    );
  };

  const handleGoogle = async (credential) => {
    try {
      await run(() => loginWithGoogle({ credential }));
    } catch (err) {
      setGoogleToken(credential);
      setEmail(err.email);
      setPassword("");
      passwordInput.current?.focus();
    }
  };

  const showHint = Boolean(hint) && !googleToken;

  return (
    <Page title={title}>
      <div className="auth">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="auth-subtitle">
            An account is optional. All it does is keep your saved articles in
            sync across devices, including any you’ve saved on this one.
          </p>
          <p>
            <Link to="/">Skip this and read the news</Link>
          </p>
          <p>
            <Link to="/privacy">What Newsful stores about you</Link>
          </p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {googleToken ? (
            <div role="status">
              <p className="auth-notice">
                <strong>{email}</strong> already has a Newsful account. Enter
                its password once to connect Google.
              </p>
            </div>
          ) : (
            <GoogleButton onCredential={handleGoogle} />
          )}
          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              readOnly={Boolean(googleToken)}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-password">
              <input
                id="password"
                ref={passwordInput}
                type={showPassword ? "text" : "password"}
                autoComplete={
                  title === "Log in" || googleToken
                    ? "current-password"
                    : "new-password"
                }
                aria-describedby={showHint ? "password-hint" : undefined}
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label="Show password"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {showHint && (
              <p className="auth-hint" id="password-hint">
                {hint}
              </p>
            )}
          </div>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="button button-solid"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "One moment…"
              : googleToken
                ? "Connect Google"
                : submitLabel}
          </button>
          {googleToken ? (
            <button
              type="button"
              className="button"
              onClick={() => {
                setGoogleToken(null);
                setPassword("");
                setError(null);
              }}
            >
              Cancel
            </button>
          ) : (
            <p className="auth-footer">{footer}</p>
          )}
        </form>
      </div>
    </Page>
  );
}
