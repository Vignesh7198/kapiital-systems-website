import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "../gsap";
import { bindLowerMotion } from "./lowerMotion";

const AUDIENCE = ["NBFCs", "MFIs", "Co-operatives", "Nidhi companies", "PACS", "Fintech lenders"];

const RAIL = [
  { id: "squarenow", n: "01", name: "SquareNow" },
  { id: "paisanow", n: "02", name: "PaisaNow" },
  { id: "getitnow", n: "03", name: "GetItNow" },
  { id: "smile", n: "04", name: "SMILE" },
];

const SMILE_RUNS = [
  ["Customer onboarding", "Lead capture, qualification, KYC, and document collection."],
  ["KYC operations", "Bureau, GST, MCA, and PAN cross-checks."],
  ["Loan origination", "Origination on SquareNow, auditable per file."],
  ["Credit appraisal", "Underwriting checklist and policy match. Exceptions escalate."],
  ["Documentation", "Sanction letter, agreement, e-sign, and e-stamp."],
  ["Disbursement", "Payment with your bank, then reconciliation."],
  ["Customer service", "WhatsApp, voice, and email helpdesk."],
];

const MAIL = [
  ["sales@kapiital.com", "Software, SMILE, and consulting", "desk-teal"],
  ["partners@kapiital.com", "Reseller, technology, and referral", "desk-amber"],
  ["press@kapiital.com", "Interviews and brand assets", "desk-violet"],
  ["careers@kapiital.com", "Roles and internships", "desk-coral"],
];

function goTo(event, id) {
  event.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function Outbound({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="chapter-link inline-flex items-center gap-1.5 text-sm">
      {children}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}

function IndexLine({ index, label }) {
  return (
    <div className="chapter-kicker flex items-baseline justify-between">
      <span>{index}</span>
      <span>{label}</span>
    </div>
  );
}

function ProductName({ name }) {
  return (
    <div className="product-name-slot">
      <h3 className="poster-title product-name">
        <span className="sr-only">{name}</span>
        <span className="product-name-track" aria-hidden="true">
          {Array.from(name).map((letter, index) => (
            <span className="product-letter-mask" key={`${name}-${index}`}>
              <span className="product-letter">{letter}</span>
            </span>
          ))}
        </span>
      </h3>
    </div>
  );
}

function Bridge({ mark, accent }) {
  return (
    <div className="chapter-bridge" style={{ "--bridge-accent": accent }} aria-hidden="true">
      {mark ? <span className="chapter-bridge-index">{mark}</span> : null}
      <span className="chapter-bridge-rule" />
    </div>
  );
}

function ChapterBody({ children, className = "" }) {
  return <div className={`chapter-inner relative z-[1] mx-auto w-full max-w-[90rem] px-6 sm:px-10 lg:pl-32 lg:pr-12 ${className}`}>{children}</div>;
}

export default function LowerPage({ onRequestDemo }) {
  const rootRef = useRef(null);
  useGSAP(() => bindLowerMotion(rootRef.current), { scope: rootRef });

  return (
    <div ref={rootRef}>
      <section id="close" className="who-band text-ink">
        <div className="who-glow who-glow-tide" aria-hidden="true" />
        <div className="who-glow who-glow-amber" aria-hidden="true" />
        <div className="who-stage relative z-[1] mx-auto flex min-h-dvh max-w-[90rem] flex-col justify-center px-6 py-28 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
          <div className="max-w-4xl">
            <p className="who-kicker">Who it is for</p>
            <h2
              data-scrub="title"
              className="who-title mt-6 max-w-[12ch] text-balance text-[clamp(3.4rem,7vw,7.25rem)] font-semibold leading-[0.9] tracking-[-0.055em]"
            >
              The financial brain for institutional lending.
            </h2>
            <p className="who-lead mt-8 max-w-md text-lg leading-relaxed">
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
                  <span className="who-index w-8 text-[11px] font-semibold tracking-[0.16em]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {name}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Bridge mark="" accent="#0e6e78" />

      <div id="suite">
        <div className="suite-products">
          <aside className="suite-rail hidden lg:block">
            <div className="suite-rail-inner">
              {RAIL.map((item) => (
                <a key={item.id} href={`#${item.id}`} data-rail onClick={(event) => goTo(event, item.id)}>
                  <span className="rail-index">{item.n}</span>
                  {item.name}
                </a>
              ))}
            </div>
          </aside>

          <article id="squarenow" data-chapter className="chapter chapter-square flex min-h-dvh items-center">
            <div className="chapter-glow" aria-hidden="true" />
            <ChapterBody className="product-split py-28">
              <div className="min-w-0">
                <IndexLine index="01" label="LOS + LMS" />
                <div className="chapter-rule mt-5" />
                <ProductName name="SquareNow" />
                <p className="chapter-copy mt-8 max-w-md text-lg leading-relaxed" data-scrub="rise">
                  Loan origination and loan management for NBFCs, MFIs, and co-operatives. Live in 4–6 weeks.
                </p>
                <p className="chapter-faint mt-5 max-w-lg text-sm leading-relaxed" data-scrub="rise">
                  Gold loan · Microfinance · NBFC · Nidhi · Auto loan · Agri finance
                </p>
                <div className="mt-8" data-scrub="rise">
                  <Outbound href="https://squarenow.co.in">squarenow.co.in</Outbound>
                </div>
              </div>
              <figure className="product-mark">
                <img src="/brand/squarenow-mark.png" alt="" width={391} height={407} decoding="async" />
              </figure>
            </ChapterBody>
          </article>

          <Bridge mark="02" accent="#c47a1a" />

          <article id="paisanow" data-chapter className="chapter chapter-paisa flex min-h-dvh items-center">
            <div className="chapter-glow" aria-hidden="true" />
            <ChapterBody className="product-split py-28">
              <div className="min-w-0">
                <IndexLine index="02" label="Agent-led" />
                <div className="chapter-rule mt-5" />
                <ProductName name="PaisaNow" />
                <p className="chapter-copy mt-8 max-w-md text-lg leading-relaxed" data-scrub="rise">
                  Agent-led digital lending for DSAs, business correspondents, and field officers.
                </p>
                <div className="hairline mt-10 w-full max-w-xl border-t" data-scrub="rise">
                  <div className="hairline flex items-baseline justify-between gap-6 border-b py-4">
                    <span className="chapter-kicker">Agent</span>
                    <span className="text-xl font-medium tracking-tight">One app for the agent</span>
                  </div>
                  <div className="hairline flex items-baseline justify-between gap-6 border-b py-4">
                    <span className="chapter-kicker">Desk</span>
                    <span className="text-xl font-medium tracking-tight">One dashboard for operations</span>
                  </div>
                </div>
                <div className="mt-8" data-scrub="rise">
                  <Outbound href="https://paisanow.live">paisanow.live</Outbound>
                </div>
              </div>
              <figure className="product-mark">
                <img src="/brand/paisanow-mark.png" alt="" width={334} height={424} decoding="async" />
              </figure>
            </ChapterBody>
          </article>

          <Bridge mark="03" accent="#5b4db8" />

          <article id="getitnow" data-chapter className="chapter chapter-getit flex min-h-dvh items-center">
            <div className="chapter-glow" aria-hidden="true" />
            <ChapterBody className="product-split py-28">
              <div className="min-w-0">
                <IndexLine index="03" label="B2B network" />
                <div className="chapter-rule mt-5" />
                <ProductName name="GetItNow" />
                <p className="chapter-copy mt-8 max-w-xl text-lg leading-relaxed" data-scrub="rise">
                  A B2B lender network. NBFCs and banks plug in once and source from many LSPs.
                </p>
                <div className="mt-8" data-scrub="rise">
                  <Outbound href="https://getitnow.digital">getitnow.digital</Outbound>
                </div>
              </div>
              <figure className="product-mark">
                <img src="/brand/getitnow-mark.png" alt="" width={453} height={383} decoding="async" />
              </figure>
            </ChapterBody>
          </article>

          <Bridge mark="04" accent="#c43b5d" />

          <article id="smile" data-chapter className="chapter chapter-smile flex min-h-dvh items-center">
            <div className="chapter-glow" aria-hidden="true" />
            <ChapterBody className="grid gap-12 py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
              <div>
                <IndexLine index="04" label="Managed service" />
                <div className="chapter-rule mt-5" />
                <h3
                  data-scrub="title"
                  className="chapter-display mt-8 max-w-[10ch] text-balance text-[clamp(3.2rem,5.4vw,5.5rem)] font-semibold leading-[0.9] tracking-[-0.05em]"
                >
                  We run the operation.
                </h3>
                <p className="chapter-copy mt-6 max-w-sm text-lg leading-relaxed" data-scrub="rise">
                  Kapiital runs the lending back office. The institution keeps the credit policy. Every decision is logged.
                </p>
                <div className="mt-8" data-scrub="rise">
                  <Outbound href="https://kapiital.com/smile-maas/">How SMILE works</Outbound>
                </div>
              </div>
              <ol data-scrub="rise">
                {SMILE_RUNS.map(([title, detail], index) => (
                  <li
                    key={title}
                    className={`smile-step hairline grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-b py-3${index === 0 ? " is-on" : ""}`}
                  >
                    <span className="smile-num pt-1 text-[11px] font-semibold tracking-[0.16em]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-xl font-medium tracking-tight">{title}</span>
                      <span className="smile-detail mt-1 block text-sm leading-relaxed">{detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </ChapterBody>
          </article>
        </div>
      </div>

      <Bridge mark="" accent="#1d6f9a" />

      <section id="security" className="chapter chapter-security flex min-h-dvh items-center">
        <div className="chapter-glow" aria-hidden="true" />
        <div className="chapter-inner relative z-[1] mx-auto w-full max-w-[90rem] px-6 py-28 sm:px-10">
          <p className="chapter-kicker">Security</p>
          <div className="chapter-rule mt-5" />
          <p
            data-scrub="title"
            className="chapter-display mt-8 max-w-4xl text-balance text-[clamp(2.1rem,4.2vw,4rem)] font-medium leading-[1.08] tracking-[-0.04em]"
          >
            India-resident data. Quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.
          </p>
          <dl className="hairline mt-16 grid border-t sm:grid-cols-2 lg:grid-cols-4" data-scrub="rise">
            {[
              ["Data", "India-resident"],
              ["Testing", "Quarterly third-party penetration testing"],
              ["SOC 2", "In process for 2026"],
              ["ISO 27001", "In process for 2026"],
            ].map(([term, detail]) => (
              <div key={term} className="hairline border-b py-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
                <dt className="chapter-kicker">{term}</dt>
                <dd className="chapter-copy mt-3 max-w-[16rem] text-base leading-relaxed">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer id="contact" className="site-footer">
        <div className="footer-spectrum" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="footer-glow" aria-hidden="true" />
        <div className="footer-glow footer-glow-teal" aria-hidden="true" />
        <div className="relative z-[1] mx-auto w-full max-w-[90rem] px-6 pb-12 pt-16 sm:px-10 sm:pb-14 sm:pt-20">
          <div className="footer-intro flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-3xl">
              <span className="footer-mark">
                <img src="/brand/kapiital-mark@2x.png" alt="" width={86} height={88} />
              </span>
              <h2 className="footer-title mt-6">Talk to the desk that fits.</h2>
              <p className="footer-hours mt-5">9am–7pm IST · Bangalore · Hyderabad · Mumbai</p>
            </div>
            <button type="button" onClick={onRequestDemo} className="footer-cta">
              Talk to us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="footer-desks">
            {MAIL.map(([address, note, tone], index) => (
              <li key={address} className={`footer-desk ${tone}`}>
                <div>
                  <span className="footer-desk-index">{String(index + 1).padStart(2, "0")}</span>
                  <p className="footer-desk-note">{note}</p>
                </div>
                <a href={`mailto:${address}`}>{address}</a>
              </li>
            ))}
          </ul>
          <p className="footer-legal">© 2026 Kapiital Systems Pvt Ltd.</p>
        </div>
      </footer>
    </div>
  );
}
