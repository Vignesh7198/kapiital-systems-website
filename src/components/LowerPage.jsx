import { useRef } from "react";
import { useGSAP } from "../gsap";
import { bindLowerMotion } from "./lowerMotion";

const AUDIENCE = ["NBFCs", "MFIs", "Co-operatives", "Nidhi companies", "PACS", "Fintech lenders"];

const CHAPTERS = [
  {
    id: "squarenow",
    tone: "square",
    name: "SquareNow",
    lede: "LOS + LMS. Live in 4–6 weeks.",
    href: "https://squarenow.co.in",
    link: "squarenow.co.in",
    lines: [
      "Origination to collections on one system.",
      "Gold, home, auto, and micro.",
      "The branch and the field.",
      "Live in four to six weeks.",
    ],
  },
  {
    id: "paisanow",
    tone: "paisa",
    name: "PaisaNow",
    lede: "Agent-led lending.",
    href: "https://paisanow.live",
    link: "paisanow.live",
    lines: [
      "Built for field agents.",
      "Collections stay on the same queue.",
      "The branch sees the field.",
      "One system for the agent and the desk.",
    ],
  },
  {
    id: "getitnow",
    tone: "getit",
    name: "GetItNow",
    lede: "A B2B lender network. NBFCs and banks plug in once and source from many LSPs.",
    href: "https://getitnow.digital",
    link: "getitnow.digital",
    lines: [
      "NBFCs and banks plug in once.",
      "Many LSPs, one connection.",
      "Source without standing up a new stack.",
      "The institution keeps its own credit decision.",
    ],
  },
  {
    id: "smile",
    tone: "smile",
    name: "SMILE",
    lede: "Kapiital runs the back office. The institution keeps the credit policy.",
    href: "https://kapiital.com/smile-maas/",
    link: "kapiital.com/smile-maas",
    lines: [
      "We run the back office.",
      "You keep the credit policy.",
      "Origination through servicing, operated for you.",
      "Your brand, our desk.",
    ],
  },
];

const SECURITY = [
  ["Data", "India-resident"],
  ["Testing", "Quarterly third-party penetration testing"],
  ["SOC 2", "In process for 2026"],
  ["ISO 27001", "In process for 2026"],
];

const MAIL = [
  ["sales@kapiital.com", "Software, SMILE, and consulting"],
  ["partners@kapiital.com", "Reseller, technology, and referral"],
  ["press@kapiital.com", "Interviews and brand assets"],
  ["careers@kapiital.com", "Roles and internships"],
];

function Chapter({ id, tone, name, lede, href, link, lines }) {
  return (
    <section id={id} className={`edit-section edit-${tone}`} data-edit="">
      <div className="edit-pin">
        <div className="edit-frame">
          <h2 className="edit-name">{name}</h2>
          <p className="edit-lede">{lede}</p>
          <a className="edit-link" href={href} target="_blank" rel="noreferrer">
            {link}
          </a>
          <ul className="edit-lines">
            {lines.map((line, index) => (
              <li className={`edit-line${index === 0 ? " is-on" : ""}`} key={line}>
                <p className="edit-line-copy">
                  <span className="edit-line-title">{line}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function LowerPage({ onRequestDemo }) {
  const rootRef = useRef(null);
  useGSAP(() => bindLowerMotion(rootRef.current), { scope: rootRef });

  return (
    <div ref={rootRef}>
      <section id="close" className="edit-audience">
        <div className="edit-pin">
          <div className="edit-frame">
            <p className="edit-kicker">Who it is for</p>
            <h2 className="edit-audience-title">The financial brain for institutional lending.</h2>
            <p className="edit-lede">One stack for a two-person fintech NBFC and a large co-operative.</p>
            <ul className="edit-audience-list">
              {AUDIENCE.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div id="suite">
        {CHAPTERS.map((chapter) => (
          <Chapter key={chapter.id} {...chapter} />
        ))}
      </div>

      <section id="security" className="edit-section edit-security" data-edit="">
        <div className="edit-pin">
          <div className="edit-frame">
            <h2 className="edit-name">Security</h2>
            <p className="edit-lede">
              India-resident data. Quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.
            </p>
            <ul className="edit-lines">
              {SECURITY.map(([title, detail], index) => (
                <li className={`edit-line${index === 0 ? " is-on" : ""}`} key={title}>
                  <p className="edit-line-copy">
                    <span className="edit-line-title">{title}</span>
                    <span className="edit-line-text">{detail}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer id="contact" className="edit-footer">
        <div className="edit-pin">
          <div className="edit-frame">
            <h2 className="edit-footer-title">Talk to the desk that fits.</h2>
            <p className="edit-muted">9am–7pm IST · Bangalore · Hyderabad · Mumbai</p>
            <button type="button" className="edit-talk" onClick={onRequestDemo}>
              Talk to us
            </button>
            <ul className="edit-mail">
              {MAIL.map(([address, note]) => (
                <li key={address}>
                  <a href={`mailto:${address}`}>
                    {note} — {address}
                  </a>
                </li>
              ))}
            </ul>
            <p className="edit-muted edit-copy">© 2026 Kapiital Systems Pvt Ltd.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
