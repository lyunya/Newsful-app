import { Link } from "react-router-dom";
import { LANES } from "../services/outlets";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <section className="footer-method" aria-labelledby="method-heading">
          <h2 id="method-heading">How this works</h2>
          <p>
            Newsful reads headlines from{" "}
            {LANES.flatMap((l) => l.outlets).length} outlets and groups the ones
            reporting the same event. Software does the matching, so now and
            then a headline lands in the wrong story.
          </p>
          <p>
            Each story shows up to three headlines per side, the most typical
            first.
          </p>
          <p>
            Which side an outlet sits on is Newsful’s own rough sorting. Links
            open the original article.
          </p>
          <p>
            <Link to="/privacy">Privacy</Link>
          </p>
        </section>
        {LANES.map((lane) => (
          <div key={lane.id} data-lane={lane.id}>
            <h3 className="lane-label">{lane.label}</h3>
            <ul>
              {lane.outlets.map(([name]) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
