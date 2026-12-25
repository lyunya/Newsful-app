// News comes from the Newsful API, which aggregates free RSS feeds per
// outlet — no metered news-API key to expire.
import config from "../config";
import { pictureUrl } from "./images";
import { LANES } from "./outlets";

// "Morning Joe – 12/24/26" and "Monday's Mini-Report, 12.7.26" are episode
// listings, not headlines.
const EPISODE_LISTING = /[,–—-]\s*\d{1,2}[./]\d{1,2}[./]\d{2,4}$/;

// Google News appends " - Source" to titles, and some arrive as nothing but
// that suffix ("- MS NOW"). Returns null when no headline is left.
export function cleanTitle(title, source) {
  let text = String(title ?? "").trim();
  if (source && text.endsWith(`- ${source}`)) {
    text = text.slice(0, -(source.length + 2));
  }
  text = text.replace(/^[\s–—-]+|[\s–—-]+$/g, "");
  if (!text || text === source || EPISODE_LISTING.test(text)) return null;
  return text;
}

function cleanArticles(articles) {
  return (articles ?? []).flatMap((article) => {
    const title = cleanTitle(article.title, article.source);
    return title
      ? [{ ...article, title, image: pictureUrl(article.image) }]
      : [];
  });
}

const cleanLanes = (lanes) =>
  Object.fromEntries(LANES.map(({ id }) => [id, cleanArticles(lanes?.[id])]));

async function getJson(path, signal) {
  const response = await fetch(`${config.API_ENDPOINT}${path}`, { signal });
  if (!response.ok) {
    const error = new Error(`Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// Returns { liberal: [...], neutral: [...], conservative: [...] }.
// Omit `query` for today's top stories.
export async function fetchNews(query, signal) {
  const search = query ? `?q=${encodeURIComponent(query)}` : "";
  return cleanLanes(await getJson(`/news${search}`, signal));
}

// Stories that several outlets are covering, grouped across lanes:
// { stories: [{ id, title, lanes, outletCount, latest }], outlets, headlines }
// Each lane holds at most three headlines, the most typical first, so
// `outletCount` can be higher than the number of headlines.
export async function fetchStories(signal) {
  const data = await getJson("/stories", signal);
  return {
    ...data,
    stories: (data.stories ?? []).map((story) => ({
      ...story,
      lanes: cleanLanes(story.lanes),
    })),
  };
}

// True when every word of the query is in the text.
export function mentions(text, query) {
  const haystack = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}
