const LAYERS = [
  {
    index: "01",
    name: "Perception",
    verb: "Sense",
    body: "Every application, repayment and field interaction becomes a signal — captured the instant it happens across web, WhatsApp, and the agent app.",
  },
  {
    index: "02",
    name: "Decisioning",
    verb: "Decide",
    body: "AI agents run your credit policy as a rule engine. KYC, underwriting, disbursal and bucket-1 collections at sub-200ms latency.",
  },
  {
    index: "03",
    name: "Adaptation",
    verb: "Learn",
    body: "Outcomes loop back as memory. The audit trail tightens, the policy sharpens. The system you launch is the weakest it will ever be.",
  },
];

export default function Solutions() {
  return (
    <section id="suite" className="scroll-mt-28 border-t border-white/5 px-5 py-24 sm:px-6 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#00E5FF]">
              AI-powered platforms · Managed services · Transformation
            </p>
            <h2 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              The financial <span className="text-metal">brain</span>.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Kapiital Systems enables financial institutions to scale faster, operate smarter and grow profitably —
              through AI-powered lending platforms, SMILE-MaaS managed services, and end-to-end business transformation
              for NBFCs, MFIs, co-operatives, Nidhi companies, PACS and fintech lenders.
            </p>
          </div>
          <aside className="glass-panel rounded-[1.75rem] p-6 sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D4AF37]">The premise</p>
            <p className="mt-4 text-base leading-relaxed text-slate-200">
              Most Indian lenders run on five vendors, an Excel sheet, and a WhatsApp group. Kapiital wires every
              signal, decision and customer into one coherent intelligence — so a 2-person fintech NBFC and a
              500-person co-operative can operate on the same stack.
            </p>
          </aside>
        </div>

        <div className="mt-16">
          <div className="flex items-end justify-between gap-6">
            <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Three layers. One mind.</h3>
            <p className="hidden max-w-sm text-sm leading-relaxed text-slate-400 md:block">
              Perception, decisioning and adaptation. Each is a product line. Together they are one organism built for
              Indian regulation.
            </p>
          </div>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/10 md:grid-cols-3">
            {LAYERS.map((layer) => (
              <li key={layer.name} className="bg-[#070D19] p-6 sm:p-8">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.22em]">
                  <span className="text-[#00E5FF]">{layer.index}</span>
                  <span className="text-slate-500">{layer.verb}</span>
                </div>
                <h4 className="mt-8 text-2xl font-semibold tracking-tight text-white">{layer.name}</h4>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{layer.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
