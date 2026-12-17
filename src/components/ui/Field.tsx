type FieldProps = {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
};

// Kisanduku kimoja cha fomu: jina lake juu, sehemu ya kuandika, na maelezo madogo chini.
export default function Field({
  label,
  name,
  type = "text",
  placeholder,
  hint,
  autoComplete,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-bold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-12 rounded-xl border border-[var(--line)] bg-white px-3.5 text-base text-[var(--brand)] outline-none focus:border-[var(--brand)]"
      />
      {hint ? <p className="text-sm">{hint}</p> : null}
    </div>
  );
}