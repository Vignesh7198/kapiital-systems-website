import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "../gsap";
import { bindLowerMotion } from "./lowerMotion";

const AUDIENCE = ["NBFCs", "MFIs", "Co-operatives", "Nidhi companies", "PACS", "Fintech lenders"];

const PRODUCTS = [
  {
    id: "squarenow",
    field: "square",
    kicker: "LOS + LMS",
    name: "SquareNow",
    lede: "Loan origination and loan management for NBFCs, MFIs, and co-operatives. Live in 4–6 weeks.",
    href: "https://squarenow.co.in",
    link: "squarenow.co.in",
    cards: [
      ["One system", "Origination through collections on one system."],
      ["Branch and field", "The branch and the field, live on one screen."],
      ["The books", "Gold, home, auto, and micro."],
      ["Go-live", "Live in 4–6 weeks."],
    ],
  },
  {
    id: "paisanow",
    field: "paisa",
    kicker: "Agent-led",
    name: "PaisaNow",
    lede: "Agent-led digital lending for DSAs, business correspondents, and field officers.",
    href: "https://paisanow.live",
    link: "paisanow.live",
    cards: [
      ["Field agents", "One app for the agent."],
      ["Collections", "Collections for the field team."],
      ["Branch queue", "One dashboard for operations."],
    ],
  },
  {
    id: "getitnow",
    field: "getit",
    kicker: "B2B network",
    name: "GetItNow",
    lede: "A B2B lender network. NBFCs and banks plug in once and source from many LSPs.",
    href: "https://getitnow.digital",
    link: "getitnow.digital",
    cards: [
      ["Lender network", "A B2B lender network."],
      ["Plug in once", "NBFCs and banks plug in once."],
      ["Many LSPs", "Source from many LSPs."],
    ],
  },
  {
    id: "smile",
    field: "smile",
    kicker: "Managed service",
    name: "SMILE",
    lede: "Kapiital runs the lending back office. The institution keeps the credit policy.",
    href: "https://kapiital.com/smile-maas/",
    link: "How SMILE works",
    cards: [
      ["Customer onboarding", "Lead capture, qualification, KYC, and document collection."],
      ["Credit appraisal", "Underwriting checklist and policy match. Exceptions escalate."],
      ["Documentation", "Sanction letter, agreement, e-sign, and e-stamp."],
      ["Disbursement", "Payment with your bank, then reconciliation."],
    ],
  },
];

function markSrc(file) {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}brand/${file}`;
}

const FILMS = {
  SquareNow: { src: "squarenow.mp4", width: 628, height: 680 },
  PaisaNow: { src: "paisanow.mp4", width: 582, height: 652 },
  GetItNow: { src: "getitnow.mp4", width: 838, height: 544 },
};

function ProductFilm({ name }) {
  const film = FILMS[name];
  if (!film) return null;
  return (
    <figure className="product-mark" aria-hidden="true">
      <video
        data-product-video=""
        className="product-mark-source"
        src={markSrc(film.src)}
        width={film.width}
        height={film.height}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
      />
      <canvas className="product-mark-film" width={film.width} height={film.height} />
    </figure>
  );
}

const MAIL = [
  ["sales@kapiital.com", "Software, SMILE, and consulting"],
  ["partners@kapiital.com", "Reseller, technology, and referral"],
  ["press@kapiital.com", "Interviews and brand assets"],
  ["careers@kapiital.com", "Roles and internships"],
];

export default function LowerPage({ onRequestDemo }) {
  const rootRef = useRef(null);
  useGSAP(() => bindLowerMotion(rootRef.current), { scope: rootRef });

  return (
    <div ref={rootRef}>
      <section id="close" className="bg-paper text-ink">
        <div className="who-stage mx-auto flex min-h-dvh max-w-[90rem] flex-col justify-center px-6 py-28 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
          <div className="max-w-4xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-tide">Who it is for</p>
            <h2
              data-scrub="title"
              className="mt-6 max-w-[12ch] text-balance text-[clamp(3.4rem,7vw,7.25rem)] font-semibold leading-[0.9] tracking-[-0.055em]"
            >
              The financial brain for institutional lending.
            </h2>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-ink/60">
              One stack for a two-person fintech NBFC and a large co-operative.
            </p>
          </div>
          <div className="mt-14 w-full max-w-sm lg:mt-0">
            <div className="who-rule" />
            <ol className="mt-2">
              {AUDIENCE.map((name, index) => (
                <li
                  key={name}
                  className={`who-name flex items-baseline gap-4 border-b border-ink/10 py-3 text-2xl font-medium tracking-tight${index === 0 ? " is-on" : ""}`}
                >
                  <span className="w-8 text-[11px] font-semibold tracking-[0.16em] text-tide">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {name}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <div id="suite">
        {PRODUCTS.map((product) => (
          <article
            key={product.id}
            id={product.id}
            data-chapter
            data-product
            className={`product-chapter product-chapter-${product.field}`}
          >
            <div className="product-pin">
              <div className={FILMS[product.name] ? "product-split" : undefined}>
                <header className="product-head">
                  <p className="product-kicker">{product.kicker}</p>
                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-lede">{product.lede}</p>
                  <a className="product-link" href={product.href} target="_blank" rel="noreferrer">
                    {product.link}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </header>
                <ProductFilm name={product.name} />
              </div>
              <div className={`product-cards${product.cards.length === 3 ? " product-cards-3" : ""}`}>
                {product.cards.map(([title, body]) => (
                  <article className="product-card" key={title}>
                    <h4>{title}</h4>
                    <p>{body}</p>
                  </article>
                ))}
              </div>
            </div>
          </article>
        ))}

        <section id="security" className="flex min-h-dvh items-center px-6 text-ink sm:px-10">
          <div className="mx-auto w-full max-w-[90rem] py-28">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-tide">Security</p>
            <div className="chapter-rule mt-5" />
            <p
              data-scrub="title"
              className="mt-8 max-w-4xl text-balance text-[clamp(2.1rem,4.2vw,4rem)] font-medium leading-[1.08] tracking-[-0.04em]"
            >
              India-resident data. Quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.
            </p>
            <dl className="mt-16 grid border-t border-ink/15 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Data", "India-resident"],
                ["Testing", "Quarterly third-party penetration testing"],
                ["SOC 2", "In process for 2026"],
                ["ISO 27001", "In process for 2026"],
              ].map(([term, detail]) => (
                <div key={term} className="border-b border-ink/15 py-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-tide">{term}</dt>
                  <dd className="mt-3 max-w-[16rem] text-base leading-relaxed text-ink/75">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>

      <footer id="contact" className="flex min-h-dvh flex-col justify-end bg-paper px-6 pb-12 pt-28 text-ink sm:px-10">
        <div className="mx-auto w-full max-w-[90rem] border-t border-ink/15 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <img
                src="/brand/kapiital-mark@2x.png"
                alt=""
                width={86}
                height={88}
                className="h-9 w-9 object-contain"
              />
              <h2 className="mt-6 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Talk to the desk that fits.</h2>
              <p className="mt-3 text-sm text-ink/55">9am–7pm IST · Bangalore · Hyderabad · Mumbai</p>
            </div>
            <button
              type="button"
              onClick={onRequestDemo}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper"
            >
              Talk to us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {MAIL.map(([address, note]) => (
              <li key={address}>
                <p className="text-xs text-ink/45">{note}</p>
                <a href={`mailto:${address}`} className="mt-1.5 block text-sm font-semibold tracking-tight">
                  {address}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-xs text-ink/40">© 2026 Kapiital Systems Pvt Ltd.</p>
        </div>
      </footer>
    </div>
  );
}
