import { useEffect } from "react";
import Footer from "./Footer";
import Header from "./Header";

export default function Page({ title, children }) {
  useEffect(() => {
    document.title = title ? `${title} · Newsful` : "Newsful";
  }, [title]);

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
