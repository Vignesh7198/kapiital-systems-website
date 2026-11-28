const TRACKS = [
  {
    name: "Lending Suite",
    body: "SquareNow, PaisaNow and GetItNow. One stack from origination to compliance.",
  },
  {
    name: "BC network",
    body: "Pre-empaneled with sponsor banks. Field-led sourcing, KYC, disbursement and servicing.",
  },
  {
    name: "Lending",
    body: "Own-book and co-lending. Personal, business, MSME, vehicle, education and gold.",
  },
  {
    name: "Consulting",
    body: "Vendor-neutral advice for institutions setting up or scaling.",
  },
];

const AUDIENCES = [
  "NBFCs",
  "MFIs",
  "Cooperative banks",
  "Credit societies",
  "Nidhi companies",
  "PACS",
  "Fintechs",
  "Section 8 lenders",
  "Urban co-operative banks",
  "Sponsor banks",
];

const OFFICES = [
  ["Bangalore", "Registered office"],
  ["Hyderabad", "Engineering hub"],
  ["Mumbai", "Sales"],
];

export default function About({ onRequestDemo }) {
  return (
    <section id="about" className="scroll-mt-28 px-5 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#00E5FF]">About</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Software, BC, lending and consulting. One team.
        </h2>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
          We started Kapiital because the lending stack in India is broken in a specific way. Most institutions run
          their business on five tools that do not speak to each other, an Excel sheet the CFO maintains by hand, and
          a WhatsApp group where the field officers actually live. Fixing it needs software, a working BC operation,
          real capital and operator-grade advice — in one place.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <blockquote className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">Vision</p>
            <p className="mt-3 text-lg leading-relaxed text-white">
              Become the preferred technology and transformation partner for small and medium financial institutions
              globally.
            </p>
          </blockquote>
          <blockquote className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#00E5FF]">Mission</p>
            <p className="mt-3 text-lg leading-relaxed text-white">
              Democratize access to world-class lending technology, analytics and operational excellence.
            </p>
          </blockquote>
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map((track, index) => (
            <li key={track.name} className="rounded-[1.5rem] border border-white/10 p-5">
              <p className="nums text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-base font-semibold text-white">{track.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{track.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">Built for</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {AUDIENCES.map((name) => (
              <li key={name} className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-slate-200">
                {name}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-4">
            {OFFICES.map(([city, role]) => (
              <li key={city}>
                <p className="text-base font-semibold text-white">{city}</p>
                <p className="text-sm text-slate-400">{role}</p>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onRequestDemo}
            className="inline-flex w-fit items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#070D19]"
          >
            Talk to us
          </button>
        </div>
        <p className="mt-4 text-sm text-slate-500">Working hours 9am–7pm IST.</p>
      </div>
    </section>
  );
}
