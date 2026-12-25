// Feeds hand out pictures at whatever size the outlet likes: 240px from the
// BBC, 4 MB originals from NPR. These hosts serve other widths on request.
const setParam = (name) => (url, width) => {
  const sized = new URL(url);
  sized.searchParams.set(name, width);
  return sized.href;
};

const RESIZERS = {
  "ichef.bbci.co.uk": (url, width) =>
    url.replace(/\/standard\/\d+\//, `/standard/${width > 240 ? 800 : 240}/`),
  "npr.brightspotcdn.com": (url, width) =>
    url.replace(/\/resize\/\d+x\d+!?\//, `/resize/${width}/`),
  "static01.nyt.com": (url, width) =>
    url.replace(
      /-mediumSquareAt3X\./,
      width > 440 ? "-articleLarge." : "-mediumThreeByTwo440.",
    ),
  // The feed encodes the "=" in "?w=1024", so the server ignores it.
  "nypost.com": (url, width) => `${url.split("?")[0]}?w=${width}`,
  "thehill.com": setParam("w"),
  "dw-wp-production.imgix.net": setParam("w"),
  "images.wsj.net": setParam("width"),
};

// Some feeds list a video stream where the picture should be.
const NOT_A_PICTURE = /\.(m3u8|mpd|mp4|m4v|mov|webm|mp3)(\?|$)/i;

export function pictureUrl(url) {
  return url && !NOT_A_PICTURE.test(url) ? url : null;
}

// Addresses to try in order: the picture at about `width` pixels, then
// exactly as the feed gave it.
export function pictureSources(url, width) {
  if (!pictureUrl(url)) return [];
  try {
    const sized = RESIZERS[new URL(url).hostname]?.(url, width) ?? url;
    return [...new Set([sized, url])];
  } catch {
    return [];
  }
}
