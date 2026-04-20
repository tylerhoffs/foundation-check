import { Resend } from "resend";
import { render } from "@react-email/components";
import type { ReactElement } from "react";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

export async function sendEmail({
  to,
  subject,
  template,
  replyTo,
}: {
  to: string | string[];
  subject: string;
  template: ReactElement;
  replyTo?: string;
}) {
  const from = process.env.EMAIL_FROM ?? "Foundation Check <onboarding@resend.dev>";
  const html = await render(template);
  const text = await render(template, { plainText: true });

  const { data, error } = await getResend().emails.send({
    from,
    to,
    subject,
    html,
    text,
    replyTo,
  });

  if (error) throw new Error(`Email send failed: ${error.message}`);
  return data;
}
