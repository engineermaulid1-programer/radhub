import nodemailer from "nodemailer";

// Mtumaji wa email kupitia Gmail. Majina ya siri yanatoka .env.local:
// GMAIL_USER (email itakayotuma) na GMAIL_APP_PASSWORD (app password ya herufi 16).
// Hayaandikwi kamwe ndani ya code.
export async function sendResetCode(to: string, code: string): Promise<void> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("GMAIL_USER / GMAIL_APP_PASSWORD missing in .env.local");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `RADHUB <${user}>`,
    to,
    subject: `${code} is your RADHUB reset code`,
    text: `Your RADHUB password reset code is ${code}. It expires in 15 minutes. If you did not request this, ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0b4f6c">
      <h2 style="margin:0 0 8px">RADHUB password reset</h2>
      <p style="margin:0 0 16px;color:#305d70">Use this code to reset your password. It expires in 15 minutes.</p>
      <div style="font-size:32px;font-weight:bold;letter-spacing:6px;background:#e9f0f1;border-radius:12px;padding:16px;text-align:center;color:#0b4f6c">${code}</div>
      <p style="margin:16px 0 0;color:#305d70;font-size:13px">If you did not request this, you can ignore this email.</p>
    </div>`,
  });
}