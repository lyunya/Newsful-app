// Client for the Newsful API (accounts + cross-device saved articles).
import config from '../config';

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${config.API_ENDPOINT}${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof body.error === 'string'
        ? body.error
        : body.error?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.code = body.code;
    error.email = body.email;
    throw error;
  }
  return body;
}

const NewsfulApi = {
  // These endpoints resolve to { authToken, user: { id, email } }.
  async login({ email, password }) {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return { authToken: res.authToken, user: res.user };
  },

  async register({ email, password }) {
    const res = await request('/users', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    // Registering also logs you in.
    return { authToken: res.authToken, user: res.user };
  },

  // Logs in or registers. `credential` is the ID token from Google's button.
  // Rejects with code 'password_required' when the address already has an
  // account; send its password along once to connect the two.
  async loginWithGoogle({ credential, password }) {
    const res = await request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential, password }),
    });
    return { authToken: res.authToken, user: res.user };
  },

  getSavedArticles(token) {
    return request('/saved-articles', { token });
  },

  saveArticle(token, { title, url, image, source }) {
    return request('/saved-articles', {
      method: 'POST',
      token,
      body: JSON.stringify({ title, url, image, source }),
    });
  },

  deleteSavedArticle(token, id) {
    return request(`/saved-articles/${id}`, { method: 'DELETE', token });
  },
};

export default NewsfulApi;
