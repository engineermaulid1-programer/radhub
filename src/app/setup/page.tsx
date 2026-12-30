import { redirect } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { getProfile } from "@/server/session";
import { setupAction } from "./actions";
import { levels, allYears } from "@/lib/programs";

// Vyuo vinavyofundisha radiography. Kuongeza chuo: ongeza mstari mmoja hapa.
const institutions = [
  "Muhimbili University of Health and Allied Sciences (MUHAS)",
  "Catholic University of Health and Allied Sciences (CUHAS)",
  "City College of Health and Allied Sciences",
];

const errors: Record<string, string> = {
  institution: "Choose your institution, or type its name.",
  level: "Choose your level.",
  year: "Choose your year of study.",
};

const inputStyle =
  "h-14 w-full rounded-2xl border border-[var(--line)] bg-white px-4 text-base text-[var(--brand)] outline-none focus:border-[var(--brand)]";

function Choice({
  name,
  value,
  checked,
}: {
  name: string;
  value: string;
  checked: boolean;
}) {
  return (
    <label className="flex h-13 flex-1 cursor-pointer items-center justify-center rounded-2xl border border-[var(--line)] bg-white px-2 text-center text-sm font-bold text-[var(--brand)] transition has-[:checked]:border-[var(--brand)] has-[:checked]:bg-[var(--brand)] has-[:checked]:text-white">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={checked}
        className="sr-only"
      />
      {value}
    </label>
  );
}

export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/register");

  const { error } = await searchParams;
  const message = typeof error === "string" ? errors[error] : undefined;

  const firstName = profile.fullName.split(" ")[0];
  const saved = profile.institution ?? "";
  const inList = institutions.includes(saved);
  const done = Boolean(profile.institution);

  return (
    <main className="flex min-h-dvh flex-col bg-[var(--brand)]">
      {/* Kichwa cha teal */}
      <div className="px-6 pb-8 pt-10 text-white">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          {done ? "Study details" : "Step 2 of 2"}
        </span>
        <h1 className="mt-4 text-3xl font-bold">
          {done ? "Your study details" : `Almost done, ${firstName}`}
        </h1>
        <p className="mt-1 text-[15px] text-[#cfe6ee]">
          This helps us show the right notes and past papers for you.
        </p>
      </div>

      {/* Sheti nyeupe */}
      <div className="flex-1 rounded-t-[28px] bg-[var(--soft)] px-5 pb-10 pt-6">
        <div className="mx-auto w-full max-w-lg">
          {message ? (
            <p
              role="alert"
              className="mb-5 rounded-2xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white"
            >
              {message}
            </p>
          ) : null}

          <form action={setupAction} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2.5">
              <label htmlFor="institution" className="px-1 text-sm font-bold text-[var(--brand)]">
                Institution
              </label>
              <select
                id="institution"
                name="institution"
                defaultValue={inList ? saved : ""}
                className={inputStyle}
              >
                <option value="">Choose your institution</option>
                {institutions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <input
                id="institutionOther"
                name="institutionOther"
                type="text"
                maxLength={120}
                defaultValue={inList ? "" : saved}
                placeholder="Or type it here"
                className={inputStyle}
              />
            </div>

            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2.5 px-1 text-sm font-bold text-[var(--brand)]">
                Level
              </legend>
              <div className="flex gap-2.5">
                {levels.map((value) => (
                  <Choice
                    key={value}
                    name="level"
                    value={value}
                    checked={profile.level === value}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2.5 px-1 text-sm font-bold text-[var(--brand)]">
                Year of study
              </legend>
              <div className="flex gap-2.5">
                {allYears.map((value) => (
                  <Choice
                    key={value}
                    name="year"
                    value={value}
                    checked={profile.year === value}
                  />
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] text-lg font-bold text-white"
            >
              {done ? "Save changes" : "Save and continue"}
              <Icon name="arrow" size={18} />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}