import nodemailer from "nodemailer";

interface SendResetEmailOptions {
  to: string;
  name: string;
  resetUrl: string;
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: SendResetEmailOptions): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || "no-reply@picksy.app";

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP email credentials are not configured in environment variables."
    );
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  const safeName = name
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; background-color: #090711; color: #F8FAFC; padding: 32px; border-radius: 16px; max-width: 560px; margin: 0 auto; border: 1px solid #302641;">
      <h1 style="margin: 0 0 12px; font-size: 24px; color: #F8FAFC;">
        Pick<span style="color: #A855F7;">sy</span>
      </h1>
      <p style="color: #A1A1AA; font-size: 15px; line-height: 1.6;">
        Hi ${safeName},
      </p>
      <p style="color: #A1A1AA; font-size: 15px; line-height: 1.6;">
        We received a request to reset the password for your Picksy account. Click the button below to choose a new password. This link expires in <strong style="color: #F8FAFC;">15 minutes</strong>.
      </p>
      <div style="margin: 28px 0;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #A855F7; color: #F8FAFC; text-decoration: none; font-weight: 600; padding: 12px 24px; border-radius: 12px;">
          Reset Password
        </a>
      </div>
      <p style="color: #71717A; font-size: 13px; line-height: 1.5;">
        If you didn't request a password reset, you can safely ignore this email.
      </p>
      <p style="color: #71717A; font-size: 12px; word-break: break-all; margin-top: 16px;">
        Or copy this link: ${resetUrl}
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Picksy" <${from}>`,
    to,
    subject: "Reset your Picksy password",
    text: `Hi ${name},\n\nReset your Picksy password using this link (valid for 15 minutes):\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.`,
    html,
  });
}
