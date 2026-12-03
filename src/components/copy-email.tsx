"use client";

import { copyEmail } from "@/lib/ui-events";
import styles from "./contato.module.css";

interface CopyEmailProps {
  email: string;
  hint: string;
  confirmation: string;
}

/** O e-mail em destaque; um clique copia o endereço. */
export default function CopyEmail({
  email,
  hint,
  confirmation,
}: CopyEmailProps) {
  const [user, domain] = email.split("@");
  return (
    <button
      type="button"
      className={styles.contactMail}
      onClick={() => copyEmail(email, confirmation)}
    >
      <span className={styles.contactMailAddress}>
        {user}
        <span className="dot">@</span>
        <wbr />
        {domain}
      </span>
      <span className={`${styles.contactMailHint} mono`}>{hint}</span>
    </button>
  );
}
