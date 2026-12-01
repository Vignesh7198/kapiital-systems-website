import { ArrowRight, ArrowUpRight } from "lucide-react";

const AUDIENCE = [
  "NBFCs",
  "MFIs",
  "Co-operatives",
  "Nidhi companies",
  "PACS",
  "Fintech lenders",
];

const PRODUCTS = [
  {
    name: "SquareNow",
    line: "Loan origination and loan management for NBFCs, MFIs, and co-operatives. Live in 4–6 weeks.",
    href: "https://squarenow.co.in",
    label: "squarenow.co.in",
  },
  {
    name: "PaisaNow",
    line: "Agent-led digital lending for DSAs, business correspondents, and field officers.",
    href: "https://paisanow.live",
    label: "paisanow.live",
  },
  {
    name: "GetItNow",
    line: "A B2B lender network. NBFCs and banks plug in once and source from many LSPs.",
    href: "https://getitnow.digital",
    label: "getitnow.digital",
  },
  {
    name: "SMILE-MaaS",
    line: "Kapiital runs the lending back office. The institution keeps the credit policy.",
    href: "https://kapiital.com/smile-maas/",
    label: "How SMILE works",
  },
];

const SMILE_RUNS = [
  "Customer onboarding",
  "KYC operations",
  "Loan origination",
  "Credit appraisal",
  "Documentation",
  "Disbursement",
  "Customer service",
];

const MAIL = [
  { address: "sales@kapiital.com", note: "Software, SMILE, and consulting" },
  { address: "partners@kapiital.com", note: "Reseller, technology, and referral" },
  { address: "press@kapiital.com", note: "Interviews and brand assets" },
  { address: "careers@kapiital.com", note: "Roles and internships" },
];

export default function LowerPage({ onRequestDemo }) {
  return (
    <div className="bg-paper text-ink">
      <section id="close" className="border-t border-ink/10 px-6 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">Who it is for</p>
          <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            The financial brain for institutional lending.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/70 sm:text-xl">
            Engineered intelligence for finance. One stack for a two-person fintech NBFC and a large co-operative.
          </p>
          <ul className="mt-10 flex flex-wrap gap-2">
            {AUDIENCE.map((name) => (
              <li
                key={name}
                className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium text-ink/80"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="products" className="border-t border-ink/10 px-6 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">Products</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Four ways in. One suite.</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {PRODUCTS.map((product) => (
              <a
                key={product.name}
                href={product.href}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between rounded-3xl border border-ink/10 bg-white/35 p-7 transition hover:border-tide/40"
              >
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight">{product.name}</h3>
                  <p className="mt-3 max-w-md text-base leading-relaxed text-ink/70">{product.line}</p>
                </div>
                <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-tide">
                  {product.label}
                  <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="smile" className="border-t border-ink/10 px-6 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">SMILE-MaaS</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">We run the operation. You stay in control.</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
              Small and medium institutional lending, as a managed service. Kapiital runs the back office on the lending suite. You set the credit policy. Every decision is logged.
            </p>
          </div>
          <div className="rounded-3xl border border-ink/10 bg-white/35 p-7">
            <p className="text-sm font-semibold text-ink">What the desk covers</p>
            <ol className="mt-5 space-y-3">
              {SMILE_RUNS.map((item, index) => (
                <li key={item} className="flex gap-4 text-base text-ink/80">
                  <span className="w-6 shrink-0 font-semibold text-tide">{String(index + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="security" className="border-t border-ink/10 px-6 py-20 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-tide">Security</p>
          <p className="mt-4 max-w-3xl text-2xl font-medium leading-snug tracking-tight sm:text-3xl">
            India-resident data. Quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.
          </p>
        </div>
      </section>

      <section id="contact" className="border-t border-ink/10 px-6 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <img src="/brand/kapiital-mark@2x.png" alt="" width={86} height={88} className="h-12 w-12 object-contain" />
              <h2 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">Talk to the desk that fits.</h2>
              <p className="mt-4 text-lg text-ink/65">9am–7pm IST · Bangalore · Hyderabad · Mumbai</p>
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
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {MAIL.map((item) => (
              <li key={item.address}>
                <a href={`mailto:${item.address}`} className="text-base font-semibold underline decoration-ink/20 underline-offset-4">
                  {item.address}
                </a>
                <p className="mt-2 text-sm text-ink/55">{item.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-16 text-sm text-ink/45">© 2026 Kapiital Systems Pvt Ltd.</p>
        </div>
      </section>
    </div>
  );
}
