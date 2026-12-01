import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "../gsap";
import { bindLowerMotion } from "./lowerMotion";

const AUDIENCE = [
  "NBFCs",
  "MFIs",
  "Co-operatives",
  "Nidhi companies",
  "PACS",
  "Fintech lenders",
];

const SQUARE_DOMAINS = ["Gold loan", "Microfinance", "NBFC", "Nidhi", "Auto loan", "Agri finance"];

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
  { address: "sales@kapiital.com", note: "Software, SMILE, and consulting" },
  { address: "partners@kapiital.com", note: "Reseller, technology, and referral" },
  { address: "press@kapiital.com", note: "Interviews and brand assets" },
  { address: "careers@kapiital.com", note: "Roles and internships" },
];

function Index({ n }) {
  return <span className="text-xs font-semibold tracking-[0.22em] text-tide">{n}</span>;
}

export default function LowerPage({ onRequestDemo }) {
  const rootRef = useRef(null);
  useGSAP(() => bindLowerMotion(rootRef.current), { scope: rootRef });

  return (
    <div ref={rootRef} className="bg-paper text-ink">
      <section id="close" className="relative px-6 pb-8 pt-24 sm:px-10 sm:pt-32">
        <span className="arrive-rule" data-motion="rule" aria-hidden="true" />
        <div className="mx-auto max-w-6xl">
          <p data-motion="kicker" className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">
            Who it is for
          </p>
          <h2
            data-motion="arrive"
            className="mt-5 max-w-4xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl"
          >
            The financial brain for institutional lending.
          </h2>
          <p data-motion="copy" className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/70 sm:text-xl">
            Engineered intelligence for finance. One stack for a two-person fintech NBFC and a large co-operative.
          </p>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCE.map((name, index) => (
              <li key={name} className="bg-paper px-6 py-7 sm:px-7">
                <div data-motion="cell">
                  <Index n={String(index + 1).padStart(2, "0")} />
                  <p className="mt-4 text-2xl font-semibold tracking-tight">{name}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="products" className="px-6 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <p data-motion="kicker" className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">
            Products
          </p>
          <h2 data-motion="arrive" className="mt-5 max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Four ways in. One suite.
          </h2>

          <a
            href="https://squarenow.co.in"
            target="_blank"
            rel="noreferrer"
            data-motion="feature"
            className="group mt-12 block rounded-[2rem] bg-ink p-7 text-paper sm:p-10 lg:p-12"
          >
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-2xl">
                <Index n="01" />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-tide">LOS + LMS</p>
                <h3 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">SquareNow</h3>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-paper/75">
                  Loan origination and loan management for NBFCs, MFIs, and co-operatives. Live in 4–6 weeks.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-tide">
                squarenow.co.in
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SQUARE_DOMAINS.map((domain) => (
                <li key={domain} className="rounded-2xl border border-paper/15 px-4 py-4 text-sm font-medium text-paper/85">
                  {domain}
                </li>
              ))}
            </ul>
          </a>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <a
              href="https://paisanow.live"
              target="_blank"
              rel="noreferrer"
              data-motion="card"
              className="group flex flex-col rounded-[2rem] border border-ink/10 bg-white/45 p-7 sm:p-8"
            >
              <Index n="02" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-tide">Agent-led</p>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight">PaisaNow</h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ink/70">
                Agent-led digital lending for DSAs, business correspondents, and field officers.
              </p>
              <div className="mt-8 space-y-2">
                <p className="rounded-2xl bg-paper px-4 py-3 text-sm font-medium">One app for the agent</p>
                <p className="rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-paper">One dashboard for operations</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-tide">
                paisanow.live
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>

            <a
              href="https://getitnow.digital"
              target="_blank"
              rel="noreferrer"
              data-motion="card"
              className="group flex flex-col rounded-[2rem] bg-tide p-7 text-paper sm:p-8"
            >
              <span className="text-xs font-semibold tracking-[0.22em] text-paper/70">03</span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-paper/75">B2B network</p>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight">GetItNow</h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-paper/80">
                A B2B lender network. NBFCs and banks plug in once and source from many LSPs.
              </p>
              <div className="mt-8 flex items-center gap-3" aria-hidden="true">
                <span className="grid gap-1.5">
                  <span className="h-3 w-8 rounded-full bg-paper/35" />
                  <span className="h-3 w-10 rounded-full bg-paper/55" />
                  <span className="h-3 w-6 rounded-full bg-paper/35" />
                </span>
                <span className="h-px w-8 bg-paper/50" />
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper text-xs font-semibold text-ink">
                  One
                </span>
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-paper">
                getitnow.digital
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          </div>

          <a
            href="https://kapiital.com/smile-maas/"
            target="_blank"
            rel="noreferrer"
            data-motion="card"
            className="group mt-4 flex flex-wrap items-end justify-between gap-8 rounded-[2rem] border border-tide/25 bg-tide/10 p-7 sm:p-10"
          >
            <div className="max-w-2xl">
              <Index n="04" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-tide">Managed service</p>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">SMILE-MaaS</h3>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
                Kapiital runs the lending back office. The institution keeps the credit policy.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-tide">
              How SMILE works
              <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </section>

      <section id="smile" className="px-6 py-8 sm:px-10 sm:py-12">
        <div className="mx-auto grid max-w-6xl gap-14 border-t border-ink/10 pt-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:pt-28">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p data-motion="kicker" className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">
              SMILE-MaaS
            </p>
            <h2 data-motion="arrive" className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              We run the operation. You stay in control.
            </h2>
            <p data-motion="copy" className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">
              Small and medium institutional lending, as a managed service. Kapiital runs the back office on the lending suite. You set the credit policy. Every decision is logged.
            </p>
          </div>
          <ol>
            {SMILE_RUNS.map(([title, detail], index) => (
              <li
                key={title}
                data-motion="step"
                className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-ink/10 py-6 last:border-b"
              >
                <span className="pt-1 text-sm font-semibold text-tide">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="text-xl font-semibold tracking-tight">{title}</p>
                  <p className="mt-1.5 text-base leading-relaxed text-ink/65">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="security" className="px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <p data-motion="kicker" className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">
            Security
          </p>
          <p data-motion="arrive" className="mt-5 max-w-3xl text-balance text-2xl font-medium leading-snug tracking-tight sm:text-4xl">
            India-resident data. Quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.
          </p>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["India-resident", "Data stays in India."],
              ["Penetration testing", "Reviewed by a third party each quarter."],
              ["SOC 2", "In process for 2026."],
              ["ISO 27001", "In process for 2026."],
            ].map(([title, note]) => (
              <li key={title} className="bg-paper px-6 py-7">
                <div data-motion="fact">
                  <p className="text-lg font-semibold tracking-tight">{title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer id="contact" className="bg-ink px-6 py-20 text-paper sm:px-10 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-10">
            <div className="max-w-xl">
              <img
                src="/brand/kapiital-mark@2x.png"
                alt=""
                width={86}
                height={88}
                data-motion="kicker"
                className="h-12 w-12 object-contain"
              />
              <h2 data-motion="arrive" className="mt-8 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
                Talk to the desk that fits.
              </h2>
              <p data-motion="copy" className="mt-4 text-lg text-paper/65">
                9am–7pm IST · Bangalore · Hyderabad · Mumbai
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestDemo}
              className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink"
            >
              Talk to us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-16 grid gap-px bg-paper/15 sm:grid-cols-2 lg:grid-cols-4">
            {MAIL.map((item) => (
              <li key={item.address} className="bg-ink py-6 sm:px-5 sm:py-7">
                <div data-motion="mail">
                  <p className="text-sm text-paper/50">{item.note}</p>
                  <a
                    href={`mailto:${item.address}`}
                    className="mt-3 block text-base font-semibold underline decoration-paper/25 underline-offset-4"
                  >
                    {item.address}
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-14 text-sm text-paper/40">© 2026 Kapiital Systems Pvt Ltd.</p>
        </div>
      </footer>
    </div>
  );
}
