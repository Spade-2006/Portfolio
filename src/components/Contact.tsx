import { site } from "@/data/content";

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-label="Contact" data-tone="light">
      <div className="contact-inner">
        <p className="mono kicker"><span lang="ja">連絡</span> — Contact</p>
        <h2 className="contact-title">
          Let&apos;s build
          <br />
          something <em>solid</em>.
        </h2>
        <p className="contact-sub">
          Open to software engineering internships and new-grad roles — especially backend. The fastest way to reach me is email.
        </p>
        <a className="contact-mail" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <ul className="contact-links mono">
          <li><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a></li>
          <li><a href={`mailto:${site.email}`}>Email ↗</a></li>
        </ul>
      </div>
      <footer className="footer mono">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span lang="ja">夜明けまで、作り続ける。</span>
        <a href="#top">Back to top ↑</a>
      </footer>
      <div className="contact-sun" aria-hidden="true" />
    </section>
  );
}
