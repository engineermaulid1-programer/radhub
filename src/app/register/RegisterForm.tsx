"use client";

import { useActionState } from "react";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import { registerAction, type RegisterState } from "./actions";

const empty: RegisterState = {
  errors: {},
  values: { fullName: "", email: "", phone: "" },
};

// Fomu ya kujisajili. Kosa linaonekana chini ya kisanduku chake,
// na alichokwisha andika mtumiaji kinabaki.
export default function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, empty);
  const { errors, values } = state;

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4" noValidate>
      <Field
        label="Full name"
        name="fullName"
        placeholder="Your full name"
        autoComplete="name"
        defaultValue={values.fullName}
        error={errors.fullName}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder="name@gmail.com"
        autoComplete="email"
        hint="You will use this email to log in."
        defaultValue={values.email}
        error={errors.email}
      />
      <Field
        label="Phone number"
        name="phone"
        type="tel"
        placeholder="07XX XXX XXX"
        autoComplete="tel"
        defaultValue={values.phone}
        error={errors.phone}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        hint="At least 8 characters"
        autoComplete="new-password"
        error={errors.password}
      />

      <div>
        <label className="flex items-start gap-3 text-sm leading-snug">
          <input type="checkbox" name="agree" className="mt-0.5 h-5 w-5" />I
          agree to the terms and the privacy notice.
        </label>
        {errors.agree ? (
          <p role="alert" className="mt-1.5 text-sm font-bold text-[#C0392B]">
            {errors.agree}
          </p>
        ) : null}
      </div>

      <SubmitButton label="Create account" pendingLabel="Creating account..." />
    </form>
  );
}