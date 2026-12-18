import { redirect } from "next/navigation";
import { getProfile } from "@/server/session";
import { setupAction } from "./actions";

// Vyuo vinavyofundisha radiography. Kuongeza chuo: ongeza mstari mmoja hapa.
const institutions = [
  "Muhimbili University of Health and Allied Sciences (MUHAS)",
  "Catholic University of Health and Allied Sciences (CUHAS)",
  "City College of Health and Allied Sciences",
];

const levels = ["Certificate", "Diploma", "Degree"];
const years = ["Year 1", "Year 2", "Year 3", "Year 4"];

const errors: Record<string, string> = {
  institution: "Choose your institution, or type its name.",
  level: "Choose your level.",
  year: "Choose your year of study.",
};

const inputStyle =
  "h-12 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 text-base text-[var(--brand)] outline-none focus:border-[var(--brand)]";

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
    <label className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[var(--line)] bg-white px-2 text-center text-sm font-bold has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[var(--accent)]">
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
}: PageProps<"/setup">) {
  const profile = await getProfile();
  if (!profile) redirect("/register");

  const { error } = await searchParams;
  const message = typeof error === "string" ? errors[error] : undefined;

  const firstName = profile.fullName.split(" ")[0];
  const saved = profile.institution ?? "";
  const inList = institutions.includes(saved);

  return (
    <main className="flex min-h-dvh flex-col bg-[var(--soft)] px-5 py-8 lg:items-center lg:justify-center">
      <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)] lg:p-10">
        <p className="font-serif text-xl font-bold">RADHUB</p>
        <p className="mt-6 text-xs font-bold uppercase tracking-wider">
          Step 2 of 2
        </p>
        <h1 className="mt-1 text-3xl font-bold">Almost done, {firstName}</h1>
        <p className="mt-1.5">
          Tell us where you study. You can change this later.
        </p>

        {message ? (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold"
          >
            {message}
          </p>
        ) : null}

        <form action={setupAction} className="mt-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="institution" className="text-sm font-bold">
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
            <label htmlFor="institutionOther" className="mt-1 text-sm">
              Not on the list? Type its name here.
            </label>
            <input
              id="institutionOther"
              name="institutionOther"
              type="text"
              maxLength={120}
              defaultValue={inList ? "" : saved}
              placeholder="Name of your college or university"
              className={inputStyle}
            />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-bold">Level</legend>
            <div className="flex gap-2">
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

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-bold">Year of study</legend>
            <div className="flex gap-2">
              {years.map((value) => (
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
            className="h-14 rounded-xl bg-[var(--brand)] text-lg font-bold text-white"
          >
            Save and continue
          </button>
        </form>
      </div>
    </main>
  );
}