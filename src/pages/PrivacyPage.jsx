import Page from "../components/Page";
import "./PrivacyPage.css";

const CONTACT = "leonmarbukh@gmail.com";

// Google's User Data Policy requires this page. Keep it true: update it, and
// the date, whenever Newsful stores or shares something new.
export default function PrivacyPage() {
  return (
    <Page title="Privacy">
      <article className="privacy">
        <h1 className="page-title">Privacy</h1>
        <p>
          You can read, search and save on Newsful without an account. If you
          make one, Newsful keeps only what it needs to log you in and sync your
          saved articles.
        </p>
        <p>Last updated December 25, 2026.</p>

        <h2>What an account stores</h2>
        <ul>
          <li>Your email address and the date you joined.</li>
          <li>
            Your password, if you set one, in a scrambled (hashed) form that
            can’t be read back.
          </li>
          <li>Your Google account ID, if you use Google to log in.</li>
          <li>
            The articles you save: headline, link, outlet, picture link and when
            you saved them.
          </li>
        </ul>

        <h2>If you use Google to log in</h2>
        <p>
          Google tells Newsful your email address, your Google account ID, and
          basic profile details such as your name and picture. Newsful uses the
          email and ID to log you in, and doesn’t store the rest. It never sees
          your Google password and can’t open your Gmail, contacts or files.
        </p>

        <h2>What stays on your device</h2>
        <p>
          Your browser remembers your login, your light or dark setting, and
          anything you save without an account. Those saves move into your
          account when you log in.
        </p>

        <h2>Who else is involved</h2>
        <ul>
          <li>
            Netlify runs the site and Neon hosts the database, so your data
            passes through or sits on their systems. Netlify’s logs can include
            technical details of a visit, such as the page or search requested.
          </li>
          <li>
            Searches are passed to Google News to find headlines, without your
            name or email.
          </li>
          <li>
            Photos load from the news outlets and fonts load from Google, so
            they can see your IP address, as with any site you visit. Google’s
            login button loads only on the login and sign-up pages.
          </li>
        </ul>
        <p>
          Newsful doesn’t sell your data, show ads, or use it for anything else.
        </p>

        <h2>Deleting your data</h2>
        <p>
          Removing a saved article deletes it from your account. To delete the
          whole account, or to ask anything about your data, write to{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a> from the address you
          signed up with. You can also disconnect Newsful in your{" "}
          <a href="https://myaccount.google.com/connections">
            Google account settings
          </a>
          .
        </p>
      </article>
    </Page>
  );
}
