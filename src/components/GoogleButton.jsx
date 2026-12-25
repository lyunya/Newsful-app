import { useEffect, useRef, useState } from "react";
import config from "../config";
import { useTheme } from "../context/ThemeContext";
import { renderGoogleButton } from "../services/google-sign-in";

// "Continue with Google", or nothing while Google sign-in isn't set up.
export default function GoogleButton({ onCredential }) {
  const { theme } = useTheme();
  const container = useRef(null);
  const latest = useRef(onCredential);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    latest.current = onCredential;
  });

  useEffect(() => {
    if (!config.GOOGLE_CLIENT_ID) return undefined;
    const abortController = new AbortController();
    renderGoogleButton(container.current, {
      onCredential: (credential) => latest.current(credential),
      isDark: theme === "dark",
      signal: abortController.signal,
    }).catch(() => {
      if (!abortController.signal.aborted) setFailed(true);
    });
    return () => abortController.abort();
  }, [theme]);

  if (!config.GOOGLE_CLIENT_ID) return null;
  return (
    <>
      {failed ? (
        <p className="auth-hint">
          Google sign-in couldn’t load. You can still use your email.
        </p>
      ) : (
        <div className="auth-google" ref={container} />
      )}
      <p className="auth-or">or use your email</p>
    </>
  );
}
