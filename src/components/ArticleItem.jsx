import { hostForUrl, laneForArticle } from "../services/outlets";
import { exactTime, timeAgo } from "../services/time";
import BookmarkButton from "./BookmarkButton";
import Photo from "./Photo";
import "./ArticleItem.css";

// One outlet's headline: who ran it, when, and under what headline.
export default function ArticleItem({ article, photo }) {
  const lane = laneForArticle(article);
  const source = article.source || hostForUrl(article.url);
  const ago = timeAgo(article.published);

  return (
    <article className="item" data-lane={lane} data-photo={photo}>
      {photo && (
        <Photo
          article={article}
          lane={lane}
          width={photo === "side" ? 240 : 800}
        />
      )}
      <div className="item-body">
        <div className="item-byline">
          <span className="item-source">{source}</span>
          {ago && (
            <time
              dateTime={article.published}
              title={exactTime(article.published)}
            >
              {ago}
            </time>
          )}
          <BookmarkButton article={article} />
        </div>
        <a
          className="item-headline"
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {article.title}
        </a>
      </div>
    </article>
  );
}
