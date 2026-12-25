import { describe, expect, it } from "vitest";
import { pictureSources, pictureUrl } from "./images";

describe("pictureSources", () => {
  it.each([
    [
      "https://ichef.bbci.co.uk/ace/standard/240/a/b.jpg",
      800,
      "https://ichef.bbci.co.uk/ace/standard/800/a/b.jpg",
    ],
    [
      "https://npr.brightspotcdn.com/dims3/default/strip/false/crop/8640x5760+0+0/resize/8640x5760!/quality/85/format/webp/?url=x",
      240,
      "https://npr.brightspotcdn.com/dims3/default/strip/false/crop/8640x5760+0+0/resize/240/quality/85/format/webp/?url=x",
    ],
    [
      "https://static01.nyt.com/images/a-mediumSquareAt3X.jpg",
      240,
      "https://static01.nyt.com/images/a-mediumThreeByTwo440.jpg",
    ],
    [
      "https://nypost.com/wp-content%2Fa.jpg?w%3D1024",
      800,
      "https://nypost.com/wp-content%2Fa.jpg?w=800",
    ],
    ["https://thehill.com/a.jpg?w=900", 240, "https://thehill.com/a.jpg?w=240"],
  ])("asks for %s at %i pixels, then as given", (url, width, sized) => {
    expect(pictureSources(url, width)).toEqual([sized, url]);
  });

  it("leaves other hosts' pictures alone", () => {
    const url = "https://example.com/a.jpg?w=2000";
    expect(pictureSources(url, 240)).toEqual([url]);
  });

  it("ignores missing pictures, videos and broken addresses", () => {
    expect(pictureSources(null, 240)).toEqual([]);
    expect(pictureSources("not a url", 240)).toEqual([]);
    expect(pictureUrl("https://example.com/abs/index.m3u8")).toBeNull();
    expect(pictureUrl("https://example.com/clip.mp4?x=1")).toBeNull();
  });
});
