import { site, socials } from "@/data/content";
import { ContactProgress, MailLine } from "@/components/ContactFx";
import Letters from "@/components/Letters";

const d = (n: number) => ({ "--d": `${n * 0.06}s` }) as React.CSSProperties;

const MOTTO = "夜明けまで、作り続ける。";

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-label="Contact" data-tone="light">
      <ContactProgress />
      <div className="contact-bg" aria-hidden="true" lang="ja">連絡</div>
      <div className="contact-inner" data-calm>
        <p className="mono kicker" data-reveal style={d(0)}>
          <span lang="ja">連絡</span> — Contact
        </p>
        <h2 className="contact-title" data-reveal="lines" aria-label="Let's build something solid.">
          <span className="line" style={d(1)} aria-hidden="true">
            <span><Letters text="Let's build" /></span>
          </span>
          <span className="line" style={d(2)} aria-hidden="true">
            <span>
              <Letters text="something" from={12} /> <em><Letters text="solid" from={22} /></em>.
            </span>
          </span>
        </h2>
        <p className="contact-sub" data-reveal style={d(4)}>
          Open to software engineering internships and new-grad roles — especially backend. The fastest way to reach me is email.
        </p>
        <p className="contact-where mono" data-reveal style={d(5)}>
          <span className="pin" aria-hidden="true" /> {site.location}
        </p>
        <div className="contact-cta" data-reveal style={d(6)}>
          <MailLine email={site.email} />
          <a className="btn-resume mono" href={site.resume} download data-magnetic data-cursor="PDF">
            <span>Résumé</span>
            <span className="btn-resume-icon" aria-hidden="true">↓</span>
          </a>
        </div>
        <ul className="contact-links">
          {socials.map((s, i) => {
            const external = s.href.startsWith("http");
            return (
              <li key={s.label} data-reveal style={d(7 + i)}>
                <a
                  href={s.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  {...(s.download ? { download: "" } : {})}
                >
                  <span className="mono">{s.label}</span>
                  <span className="contact-handle">{s.handle}</span>
                  <span className="contact-arrow" aria-hidden="true">{s.download ? "↓" : "↗"}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <footer className="footer mono">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span className="motto" lang="ja" data-reveal="motto" aria-label={MOTTO}>
          {Array.from(MOTTO).map((c, i) => (
            <span key={i} aria-hidden="true" style={{ "--c": i } as React.CSSProperties}>{c}</span>
          ))}
        </span>
        <a href="#top">Back to top ↑</a>
      </footer>
      <div className="contact-sun" data-reveal="sun" aria-hidden="true" />
    </section>
  );
}
