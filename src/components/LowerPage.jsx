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
  ["sales@kapiital.com", "Software, SMILE, and consulting"],
  ["partners@kapiital.com", "Reseller, technology, and referral"],
  ["press@kapiital.com", "Interviews and brand assets"],
  ["careers@kapiital.com", "Roles and internships"],
];

const MARKS = {
  SquareNow: { src: "/brand/squarenow-mark.png", width: 391, height: 407 },
  PaisaNow: { src: "/brand/paisanow-mark.png", width: 334, height: 424 },
  GetItNow: { src: "/brand/getitnow-mark.png", width: 453, height: 383 },
};

function goTo(event, id) {
  event.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function Outbound({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foam"
    >
      {children}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}

function IndexLine({ index, label }) {
  return (
    <div className="flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.32em] text-foam">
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

function ProductMark({ name }) {
  const mark = MARKS[name];
  return (
    <figure className="product-mark">
      <img src={mark.src} alt="" width={mark.width} height={mark.height} decoding="async" />
    </figure>
  );
}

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

      <div id="suite" className="bg-ink text-mist">
        <div className="mx-auto grid max-w-[90rem] lg:grid-cols-[7.5rem_minmax(0,1fr)]">
          <aside className="suite-rail hidden px-6 lg:block">
            <div className="suite-rail-inner">
              {RAIL.map((item) => (
                <a key={item.id} href={`#${item.id}`} data-rail onClick={(event) => goTo(event, item.id)}>
                  <span className="rail-index">{item.n}</span>
                  {item.name}
                </a>
              ))}
            </div>
          </aside>

          <div className="min-w-0 px-6 sm:px-10 lg:pl-0 lg:pr-12">
            <article id="squarenow" data-chapter className="flex min-h-dvh items-center">
              <div className="product-split w-full py-28">
                <div className="min-w-0">
                  <IndexLine index="01" label="LOS + LMS" />
                  <div className="chapter-rule mt-5" />
                  <ProductName name="SquareNow" />
                  <p className="mt-8 max-w-md text-lg leading-relaxed text-mist/65">
                    Loan origination and loan management for NBFCs, MFIs, and co-operatives. Live in 4–6 weeks.
                  </p>
                  <p className="mt-5 max-w-lg text-sm leading-relaxed text-mist/50">
                    Gold loan · Microfinance · NBFC · Nidhi · Auto loan · Agri finance
                  </p>
                  <div className="mt-8">
                    <Outbound href="https://squarenow.co.in">squarenow.co.in</Outbound>
                  </div>
                </div>
                <ProductMark name="SquareNow" />
              </div>
            </article>

            <article id="paisanow" data-chapter className="flex min-h-dvh items-center">
              <div className="product-split w-full py-28">
                <div className="min-w-0">
                  <IndexLine index="02" label="Agent-led" />
                  <div className="chapter-rule mt-5" />
                  <ProductName name="PaisaNow" />
                  <p className="mt-8 max-w-md text-lg leading-relaxed text-mist/65">
                    Agent-led digital lending for DSAs, business correspondents, and field officers.
                  </p>
                  <div className="mt-10 w-full max-w-xl border-t border-mist/15">
                    <div className="flex items-baseline justify-between gap-6 border-b border-mist/15 py-4">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-foam">Agent</span>
                      <span className="text-xl font-medium tracking-tight">One app for the agent</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-6 border-b border-mist/15 py-4">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-foam">Desk</span>
                      <span className="text-xl font-medium tracking-tight">One dashboard for operations</span>
                    </div>
                  </div>
                  <div className="mt-8">
                    <Outbound href="https://paisanow.live">paisanow.live</Outbound>
                  </div>
                </div>
                <ProductMark name="PaisaNow" />
              </div>
            </article>

            <article id="getitnow" data-chapter className="flex min-h-dvh items-center">
              <div className="product-split w-full py-28">
                <div className="min-w-0">
                  <IndexLine index="03" label="B2B network" />
                  <div className="chapter-rule mt-5" />
                  <ProductName name="GetItNow" />
                  <p className="mt-8 max-w-xl text-lg leading-relaxed text-mist/65">
                    A B2B lender network. NBFCs and banks plug in once and source from many LSPs.
                  </p>
                  <div className="mt-8">
                    <Outbound href="https://getitnow.digital">getitnow.digital</Outbound>
                  </div>
                </div>
                <ProductMark name="GetItNow" />
              </div>
            </article>

            <article id="smile" data-chapter className="flex min-h-dvh items-center">
              <div className="grid w-full gap-12 py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
                <div>
                  <IndexLine index="04" label="Managed service" />
                  <div className="chapter-rule mt-5" />
                  <h3 className="mt-8 max-w-[10ch] text-balance text-[clamp(3.2rem,5.4vw,5.5rem)] font-semibold leading-[0.9] tracking-[-0.05em]">
                    We run the operation.
                  </h3>
                  <p className="mt-6 max-w-sm text-lg leading-relaxed text-mist/65">
                    Kapiital runs the lending back office. The institution keeps the credit policy. Every decision is logged.
                  </p>
                  <div className="mt-8">
                    <Outbound href="https://kapiital.com/smile-maas/">How SMILE works</Outbound>
                  </div>
                </div>
                <ol>
                  {SMILE_RUNS.map(([title, detail], index) => (
                    <li
                      key={title}
                      className={`smile-step grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-b border-mist/12 py-3${index === 0 ? " is-on" : ""}`}
                    >
                      <span className="pt-1 text-[11px] font-semibold tracking-[0.16em] text-foam">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="block text-xl font-medium tracking-tight">{title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-mist/55">{detail}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          </div>
        </div>

        <section id="security" className="flex min-h-dvh items-center px-6 sm:px-10">
          <div className="mx-auto w-full max-w-[90rem] py-28">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-foam">Security</p>
            <div className="chapter-rule mt-5" />
            <p
              data-scrub="title"
              className="mt-8 max-w-4xl text-balance text-[clamp(2.1rem,4.2vw,4rem)] font-medium leading-[1.08] tracking-[-0.04em]"
            >
              India-resident data. Quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.
            </p>
            <dl className="mt-16 grid border-t border-mist/15 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Data", "India-resident"],
                ["Testing", "Quarterly third-party penetration testing"],
                ["SOC 2", "In process for 2026"],
                ["ISO 27001", "In process for 2026"],
              ].map(([term, detail]) => (
                <div key={term} className="border-b border-mist/15 py-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foam">{term}</dt>
                  <dd className="mt-3 max-w-[16rem] text-base leading-relaxed text-mist/75">{detail}</dd>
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
