import { Resend } from "resend";

import { env } from "@/config/env";
import type { SendEmailPayload, SendEmailResult } from "@/types/communication.types";

let client: Resend | null = null;

function getResendClient(): Resend {
  if (!client) {
    client = new Resend(env.RESEND_API_KEY);
  }
  return client;
}

export async function sendEmailViaResend(payload: SendEmailPayload): Promise<SendEmailResult> {
  if (env.NODE_ENV === "test") {
    return { resendId: `test_${Date.now()}`, success: true };
  }

  try {
    const resend = getResendClient();
    const result = await resend.emails.send({
      from: env.RESEND_FROM_EMAIL ?? "NearMeet <meetings@localhost>",
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.replyTo,
      attachments: payload.attachments?.map((a) => ({
        filename: a.filename,
        content: typeof a.content === "string" ? Buffer.from(a.content) : a.content,
      })),
      tags: payload.tags,
    });

    if (result.error) {
      return { resendId: null, success: false, error: result.error.message };
    }

    return { resendId: result.data?.id ?? null, success: true };
  } catch (error) {
    return {
      resendId: null,
      success: false,
      error: error instanceof Error ? error.message : "Email send failed",
    };
  }
}

/** @deprecated Use sendEmailViaResend via email.service */
export async function sendEmail(to: string, subject: string, html: string) {
  const result = await sendEmailViaResend({ to, subject, html });
  if (!result.success) throw new Error(result.error ?? "Email send failed");
  return result;
}
