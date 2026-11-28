export default function SectionHeading({ eyebrow, title, body, align = "left" }) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#00E5FF]">{eyebrow}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.7rem] lg:leading-[1.12]">
        {title}
      </h2>
      {body ? <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">{body}</p> : null}
    </div>
  );
}
