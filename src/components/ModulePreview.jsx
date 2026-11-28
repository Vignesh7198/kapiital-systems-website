import { ArrowUpRight } from "lucide-react";

const PRODUCTS = [
  {
    index: "01",
    name: "SquareNow",
    href: "https://squarenow.co.in/",
    role: "AI lending OS",
    body: "For NBFCs, MFIs and co-operatives. Loan origination and loan management on one stack.",
    note: "4–6 week go-live",
    accent: "#00E5FF",
  },
  {
    index: "02",
    name: "PaisaNow",
    href: "https://paisanow.live/",
    role: "Agent-led lending",
    body: "For DSAs, business correspondents and field officers. Multi-lender, multi-product.",
    note: "Field to disbursal",
    accent: "#D4AF37",
  },
  {
    index: "03",
    name: "GetItNow",
    href: "https://getitnow.digital/",
    role: "B2B lender network",
    body: "NBFCs and banks plug in once and source from many lending service providers.",
    note: "One connection",
    accent: "#7C9CFF",
  },
];

export default function ModulePreview() {
  return (
    <section id="products" className="scroll-mt-28 px-5 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#00E5FF]">Lending Suite</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Three brands. One suite.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Buy a module, a product, or the whole stack. SquareNow, PaisaNow and GetItNow share the same lending
            lifecycle.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <a
              key={product.name}
              href={product.href}
              target="_blank"
              rel="noreferrer"
              className="group flex min-h-[22rem] flex-col justify-between rounded-[1.75rem] border border-white/10 bg-[rgba(15,23,42,0.55)] p-6 transition-colors hover:border-[rgba(0,229,255,0.45)] sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.22em] text-slate-500">{product.index}</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-slate-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: product.accent }}>
                  {product.role}
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-tight text-white">{product.name}</h3>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-300">{product.body}</p>
              </div>
              <p className="mt-8 border-t border-white/10 pt-4 text-sm text-slate-400">{product.note}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
