import { useEffect, useId, useRef, useState } from "react";
import { Check, X } from "lucide-react";

const INITIAL = {
  name: "",
  email: "",
  phone: "",
  institution: "",
  portfolio: "SquareNow",
  date: "",
  notes: "",
};

/**
 * Integration point for the demo form.
 * Replace the body with a POST to your CRM or inbox when you go live.
 */
async function submitDemoRequest(payload) {
  await new Promise((resolve) => setTimeout(resolve, 650));
  return { ok: true, payload };
}

export default function DemoModal({ open, onClose }) {
  const titleId = useId();
  const firstField = useRef(null);
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => firstField.current?.focus());
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setDone(false);
      setErrors({});
      setSubmitting(false);
    }
  }, [open]);

  if (!open) return null;

  function update(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    const next = {};
    if (values.name.trim().length < 2) next.name = "Enter the name we should address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter a work email.";
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10) next.phone = "Enter a reachable phone number.";
    if (values.institution.trim().length < 2) next.institution = "Enter the institution name.";
    return next;
  }

  async function onSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      const field = Object.keys(next)[0];
      event.currentTarget.querySelector(`[name="${field}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await submitDemoRequest({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        institution: values.institution.trim(),
        portfolio: values.portfolio,
        date: values.date,
        notes: values.notes.trim(),
      });
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-6" role="presentation">
      <button type="button" className="absolute inset-0 bg-ink/40 backdrop-blur-sm" aria-label="Close demo form" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-[1.75rem] border border-ink/10 bg-[#f7f4ee] p-6 shadow-[0_24px_80px_rgba(28,36,48,0.18)] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-tide">Talk to us</p>
            <h2 id={titleId} className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              {done ? "Your note is in." : "Tell us what you are running."}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 text-ink/70 hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <div className="mt-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-tide/10 text-tide">
              <Check className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">
              Thanks, {values.name.trim().split(" ")[0]}. The team replies to {values.email.trim()} about{" "}
              {values.institution.trim()} within one business day.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
            >
              Back to the platform
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" name="name" value={values.name} onChange={update} error={errors.name} inputRef={firstField} autoComplete="name" />
              <Field label="Work email" name="email" type="email" value={values.email} onChange={update} error={errors.email} autoComplete="email" />
              <Field label="Phone" name="phone" value={values.phone} onChange={update} error={errors.phone} autoComplete="tel" />
              <Field label="Institution" name="institution" value={values.institution} onChange={update} error={errors.institution} autoComplete="organization" />
            </div>
            <label className="block text-sm">
              <span className="text-ink/70">What are you looking at?</span>
              <select
                name="portfolio"
                value={values.portfolio}
                onChange={update}
                className="mt-1.5 w-full rounded-2xl border border-ink/15 bg-white px-3 py-3 text-ink outline-none"
              >
                {["SquareNow", "PaisaNow", "GetItNow", "SMILE-MaaS", "Consulting", "Not sure yet"].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-ink/70">Preferred day</span>
              <input
                type="date"
                name="date"
                value={values.date}
                onChange={update}
                className="mt-1.5 w-full rounded-2xl border border-ink/15 bg-white px-3 py-3 text-ink outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-ink/70">What should we prepare?</span>
              <textarea
                name="notes"
                value={values.notes}
                onChange={update}
                rows={3}
                placeholder="Institution type, products, and what you want to change."
                className="mt-1.5 w-full resize-none rounded-2xl border border-ink/15 bg-white px-3 py-3 text-ink outline-none placeholder:text-ink/35"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper disabled:opacity-70"
            >
              {submitting ? "Sending…" : "Start a conversation"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, name, error, inputRef, ...props }) {
  return (
    <label className="block text-sm">
      <span className="text-ink/70">{label}</span>
      <input
        ref={inputRef}
        name={name}
        {...props}
        className={`mt-1.5 w-full rounded-2xl border bg-white px-3 py-3 text-ink outline-none ${
          error ? "border-rose-600/70" : "border-ink/15"
        }`}
      />
      {error ? <span className="mt-1 block text-xs text-rose-700">{error}</span> : null}
    </label>
  );
}
