const MODULES = [
  {
    code: "LOS",
    name: "Loan Origination System",
    body: "Application capture, KYC, document collection, underwriting workflow, sanction and disbursement orchestration.",
  },
  {
    code: "LMS",
    name: "Loan Management System",
    body: "Servicing, repayments, accruals, top-ups, restructuring and foreclosure. Multi-product, multi-entity.",
  },
  {
    code: "CRM",
    name: "Customer Relationship",
    body: "Lead-to-loan-to-renewal lifecycle. Customer 360, cross-sell prompts and relationship-manager workflows.",
  },
  {
    code: "Collections",
    name: "Collection Management",
    body: "Bucket 1–3 collections across voice, WhatsApp, SMS and the field, with THALA AI bots integrated.",
  },
  {
    code: "Dashboards",
    name: "Executive Dashboard Suite",
    body: "CEO, CRO and CFO views. Branch-wise, product-wise and officer-wise cuts of the same book.",
  },
  {
    code: "DMS",
    name: "Document Management",
    body: "Versioning, e-sign, e-stamp, secure storage and retention policies. An audit trail for every document touch.",
  },
];

export default function Modules() {
  return (
    <section id="modules" className="scroll-mt-28 px-5 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#00E5FF]">Complete lifecycle</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Six modules. One book.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            Each module can be taken on its own, or as part of SquareNow, PaisaNow or GetItNow.
          </p>
        </div>

        <ol className="mt-12 divide-y divide-white/10 border-y border-white/10">
          {MODULES.map((module, index) => (
            <li key={module.code} className="grid gap-3 py-6 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-8 sm:py-7">
              <div className="flex items-baseline gap-3 sm:block">
                <span className="nums text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</span>
                <p className="text-sm font-semibold tracking-[0.16em] text-[#00E5FF] sm:mt-1">{module.code}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-white">{module.name}</h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">{module.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
