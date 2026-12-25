import { useEffect } from "react";
import { useNavigationType } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

export default function Page({ title, children }) {
  useEffect(() => {
    document.title = title ? `${title} · Newsful` : "Newsful";
  }, [title]);

  // Links open pages at the top. Back and Forward are left to the browser.
  const navigation = useNavigationType();
  useEffect(() => {
    if (navigation === "PUSH") window.scrollTo(0, 0);
    // Only when the page opens, not when its own address changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Header />
      <main id="main" className="page" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
