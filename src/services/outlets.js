// The outlets the API reads for matched stories, by side. Mirrors
// src/stories/story-sources.js in newsful-api: update both together.
export const LANES = [
  {
    id: "liberal",
    label: "Liberal",
    outlets: [
      ["ABC News", "abcnews.go.com"],
      ["Axios", "axios.com"],
      ["CBS News", "cbsnews.com"],
      ["CNN", "cnn.com"],
      ["HuffPost", "huffpost.com"],
      ["MS NOW", "ms.now"],
      ["NBC News", "nbcnews.com"],
      ["New York Times", "nytimes.com"],
      ["The Guardian", "theguardian.com"],
      ["Washington Post", "washingtonpost.com"],
    ],
  },
  {
    id: "neutral",
    label: "Neutral",
    outlets: [
      ["Al Jazeera", "aljazeera.com"],
      ["AP", "apnews.com"],
      ["BBC", "bbc.com"],
      ["Bloomberg", "bloomberg.com"],
      ["NewsNation", "newsnationnow.com"],
      ["Newsweek", "newsweek.com"],
      ["NPR", "npr.org"],
      ["PBS News", "pbs.org"],
      ["Reuters", "reuters.com"],
      ["Semafor", "semafor.com"],
      ["The Hill", "thehill.com"],
      ["UPI", "upi.com"],
      ["Wall Street Journal", "wsj.com"],
    ],
  },
  {
    id: "conservative",
    label: "Conservative",
    outlets: [
      ["Breitbart", "breitbart.com"],
      ["Daily Caller", "dailycaller.com"],
      ["Daily Signal", "dailysignal.com"],
      ["Daily Wire", "dailywire.com"],
      ["Fox News", "foxnews.com"],
      ["Just the News", "justthenews.com"],
      ["National Review", "nationalreview.com"],
      ["New York Post", "nypost.com"],
      ["New York Sun", "nysun.com"],
      ["Washington Examiner", "washingtonexaminer.com"],
      ["Washington Times", "washingtontimes.com"],
    ],
  },
];

// Names and domains that older bookmarks may carry.
const ALIASES = [
  ["MSNBC", "msnbc.com", "liberal"],
  ["BBC News", "bbc.co.uk", "neutral"],
  ["AP News", "ap.org", "neutral"],
  ["Associated Press", "apnews.com", "neutral"],
];

const normalizeName = (name = "") =>
  String(name)
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9]/g, "");

const laneByName = new Map();
const laneByDomain = new Map();
for (const { id, outlets } of LANES) {
  for (const [name, domain] of outlets) {
    laneByName.set(normalizeName(name), id);
    laneByDomain.set(domain, id);
  }
}
for (const [name, domain, id] of ALIASES) {
  laneByName.set(normalizeName(name), id);
  laneByDomain.set(domain, id);
}

export function hostForUrl(url = "") {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// Bookmarks come back from the server without a lane, and many of their
// links are news.google.com redirects, so the outlet's name is the best clue.
export function laneForArticle({ lane, source, url } = {}) {
  if (LANES.some(({ id }) => id === lane)) return lane;

  const byName = laneByName.get(normalizeName(source));
  if (byName) return byName;

  const host = hostForUrl(url);
  for (const [domain, id] of laneByDomain) {
    if (host === domain || host.endsWith(`.${domain}`)) return id;
  }
  return "neutral";
}
