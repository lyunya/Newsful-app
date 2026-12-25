import { Link } from "react-router-dom";
import ArticleItem from "../components/ArticleItem";
import Loading from "../components/Loading";
import Notice from "../components/Notice";
import Page from "../components/Page";
import { useAuth } from "../context/AuthContext";
import { useSavedArticles } from "../context/SavedArticlesContext";
import { LANES, laneForArticle } from "../services/outlets";
import { topicForTitle } from "../services/topics";
import "./SavedPage.css";

function groupByLaneAndTopic(articles) {
  return LANES.map((lane) => {
    const own = articles.filter(
      (article) => laneForArticle(article) === lane.id,
    );
    const topics = new Map();
    for (const article of own) {
      const topic = topicForTitle(article.title ?? "");
      if (!topics.has(topic.id))
        topics.set(topic.id, { ...topic, articles: [] });
      topics.get(topic.id).articles.push(article);
    }
    return {
      ...lane,
      count: own.length,
      topics: [...topics.values()].sort((a, b) =>
        a.label.localeCompare(b.label),
      ),
    };
  });
}

// How the saved list splits between the sides.
function Balance({ lanes }) {
  return (
    <ul className="balance" aria-label="Saved articles by side">
      {lanes
        .filter(({ count }) => count > 0)
        .map((lane) => (
          <li
            key={lane.id}
            data-lane={lane.id}
            style={{ flexGrow: lane.count }}
          >
            <strong>{lane.count}</strong> {lane.label.toLowerCase()}
          </li>
        ))}
    </ul>
  );
}

export default function SavedPage() {
  const { user } = useAuth();
  const { savedArticles, isLoading, error } = useSavedArticles();
  const lanes = groupByLaneAndTopic(savedArticles);

  return (
    <Page title="Saved">
      <div className="saved-head">
        <h1 className="page-title">Saved</h1>
        {savedArticles.length > 0 && <Balance lanes={lanes} />}
        {!user && savedArticles.length > 0 && (
          <p>
            Saved on this device only. <Link to="/login">Log in</Link> to keep
            them everywhere.
          </p>
        )}
      </div>

      {error && (
        <Notice role="alert" title="Couldn’t load your saved articles">
          {error}
        </Notice>
      )}

      {savedArticles.length > 0 ? (
        <div className="saved-lanes">
          {lanes.map((lane) => (
            <section
              key={lane.id}
              data-lane={lane.id}
              aria-labelledby={`saved-${lane.id}`}
            >
              <h2 className="lane-label" id={`saved-${lane.id}`}>
                {lane.label}
              </h2>
              {lane.count === 0 && (
                <p className="saved-none">
                  Nothing from {lane.label.toLowerCase()} outlets yet.
                </p>
              )}
              {lane.topics.map((topic) => (
                <div className="saved-topic" key={topic.id}>
                  <h3>{topic.label}</h3>
                  <ul>
                    {topic.articles.map((article) => (
                      <li key={article.url}>
                        <ArticleItem
                          article={{ ...article, lane: lane.id }}
                          photo={article.image ? "side" : undefined}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      ) : isLoading ? (
        <Loading>Loading your saved articles…</Loading>
      ) : (
        !error && (
          <Notice title="Nothing saved yet">
            Use the bookmark next to any headline on{" "}
            <Link to="/">today’s page</Link>. You don’t need an account.
          </Notice>
        )
      )}
    </Page>
  );
}
