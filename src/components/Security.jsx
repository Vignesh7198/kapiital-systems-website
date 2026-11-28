const REASONS = [
  {
    name: "Technology + operations",
    body: "Deploy the software in-house, or layer SMILE-MaaS on top and we run the lending back office. Same stack, your choice.",
  },
  {
    name: "AI decision intelligence",
    body: "Delinquency prediction, collection prioritisation and fraud detection — operating tools, not science projects.",
  },
  {
    name: "Lending domain expertise",
    body: "Most of the team has spent time inside NBFCs, MFIs and co-operatives. We have lived the problem.",
  },
  {
    name: "Faster time-to-value",
    body: "4–6 weeks for a SquareNow vanilla go-live. 12–16 weeks for a new NBFC set-up.",
  },
  {
    name: "Scalable architecture",
    body: "Cloud-native. Multi-tenant by default, single-tenant for enterprise. From a 2-person NBFC to a 500-person co-op.",
  },
  {
    name: "Enterprise security",
    body: "India-resident data and quarterly third-party penetration testing. SOC 2 and ISO 27001 are in process for 2026.",
  },
];

export default function Security() {
  return (
    <section id="advantage" className="scroll-mt-28 px-5 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Six reasons customers come back.
        </h2>
        <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason, index) => (
            <li key={reason.name}>
              <p className="nums text-sm text-[#00E5FF]">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight text-white">{reason.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{reason.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
