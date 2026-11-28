const STATS = [
  { value: "30–50%", label: "Lower operating effort than running the back office entirely in-house." },
  { value: "4–6 wks", label: "SquareNow stack live behind the operation." },
  { value: "7", label: "Specialist tracks, from onboarding through collections." },
  { value: "<200ms", label: "Decisioning API latency, demonstrated at go-live on your portfolio." },
];

const TRACKS = [
  ["Customer onboarding", "Lead capture, qualification, KYC, document collection and completeness checks."],
  ["KYC operations", "Bureau, GST, MCA and PAN cross-checks, plus fraud heuristics and borrower communication."],
  ["LOS processing", "Origination on SquareNow. Configurable per product. Auditable per file."],
  ["Credit appraisal", "Underwriting checklist, policy match and exception escalation. The committee sees judgment cases."],
  ["Documentation", "Sanction letter, agreement, e-sign, e-stamp and a tamper-evident audit log."],
  ["Disbursement", "Payment orchestration with your bank, reconciliation, ledger posting and borrower confirmation."],
  ["Customer service", "WhatsApp, voice and email. Multilingual. Grievance redressal aligned to the RBI fair-practice code."],
];

export default function Metrics() {
  return (
    <section id="smile" className="scroll-mt-28 px-5 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-[rgba(0,229,255,0.22)] bg-[rgba(15,23,42,0.55)]">
        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">SMILE-MaaS</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              We run the operation. You stay in control.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Small & Medium Institutional Lending — Management as a Service. Kapiital runs the lending back office:
              onboarding, KYC, credit, disbursement, collections and reporting. You set the credit policy. We operate
              against it. Every decision is logged.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10">
            {STATS.map((stat) => (
              <div key={stat.value} className="bg-[#070D19] p-5 sm:p-6">
                <dt className="nums text-2xl font-semibold tracking-tight text-white sm:text-3xl">{stat.value}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-400">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ol className="grid gap-8 border-t border-white/10 p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-4 lg:p-12">
          {TRACKS.map(([title, body], index) => (
            <li key={title}>
              <p className="nums text-[11px] font-semibold tracking-[0.18em] text-[#00E5FF]">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-base font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
