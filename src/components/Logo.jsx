export default function Logo({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/brand/kapiital-mark@2x.png"
        alt=""
        width={86}
        height={88}
        decoding="async"
        className={compact ? "h-8 w-8 object-contain" : "h-9 w-9 object-contain"}
      />
      <span className={`font-semibold tracking-tight text-white ${compact ? "text-sm" : "text-[15px]"}`}>
        Kapiital <span className="font-medium text-white/65">Systems</span>
      </span>
    </span>
  );
}
