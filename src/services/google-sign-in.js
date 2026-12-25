// Google's sign-in button. Its script loads the first time a login page asks
// for it, so reading the news never contacts Google's sign-in service.
// https://developers.google.com/identity/gsi/web/reference/js-reference
import config from "../config";

const SCRIPT_URL = "https://accounts.google.com/gsi/client";

let ready = null;
let handleCredential = null;

function loadScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Google sign-in did not load"));
    };
    document.head.append(script);
  });
}

function prepare() {
  ready ??= loadScript().then(
    () =>
      window.google.accounts.id.initialize({
        client_id: config.GOOGLE_CLIENT_ID,
        callback: ({ credential }) => handleCredential?.(credential),
      }),
    (error) => {
      ready = null; // let the next visit try again
      throw error;
    },
  );
  return ready;
}

// Draws the button into `element`. `onCredential` gets the ID token.
export async function renderGoogleButton(
  element,
  { onCredential, isDark, signal },
) {
  await prepare();
  if (signal.aborted) return;
  handleCredential = onCredential;
  element.replaceChildren();
  window.google.accounts.id.renderButton(element, {
    type: "standard",
    theme: isDark ? "filled_black" : "outline",
    size: "large",
    shape: "rectangular",
    text: "continue_with",
    logo_alignment: "center",
    // Google accepts 200 to 400 pixels.
    width: Math.min(400, Math.max(200, element.clientWidth)),
  });
}
