"use client";

import { copyEmail } from "@/lib/ui-events";

interface CopyEmailProps {
  email: string;
  label: string;
  hint: string;
  confirmation: string;
}

/** O e-mail em destaque; um clique copia o endereço. */
export default function CopyEmail({ email, label, hint, confirmation }: CopyEmailProps) {
  const [user, domain] = email.split("@");
  return (
    <button
      type="button"
      className="contact-mail"
      aria-label={`${label}: ${email}`}
      onClick={() => copyEmail(email, confirmation)}
    >
      <span className="contact-mail-address">
        {user}
        <span className="dot">@</span>
        <wbr />
        {domain}
      </span>
      <span className="contact-mail-hint mono">{hint}</span>
    </button>
  );
}
