const config = {
  API_ENDPOINT:
    import.meta.env.VITE_API_ENDPOINT || 'https://newsful-api.netlify.app/api',
  // OAuth client ID from Google Cloud: a public identifier, not a secret. The
  // API checks sign-ins against the same one. An empty value hides the button.
  GOOGLE_CLIENT_ID:
    import.meta.env.VITE_GOOGLE_CLIENT_ID ??
    '1030781820940-2qg864p33m6lcadtdfmm53g90756p4pm.apps.googleusercontent.com',
  TOKEN_KEY: 'newsful-auth-token',
  USER_KEY: 'newsful-user',
  GUEST_SAVES_KEY: 'newsful-guest-saves',
  THEME_KEY: 'newsful-theme',
};

export default config;
