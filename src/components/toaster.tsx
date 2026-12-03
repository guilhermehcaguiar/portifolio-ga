"use client";

import { useEffect, useState } from "react";
import { onToast } from "@/lib/ui-events";
import styles from "./toaster.module.css";

const DURATION = 1800;

/** Aviso curto e anunciado por leitores de tela (ex.: e-mail copiado). */
export default function Toaster() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const off = onToast((text) => {
      setMessage(text);
      setVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(false), DURATION);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      className={`${styles.toast} mono`}
      role="status"
      data-toast
      data-visible={visible || undefined}
    >
      {message}
    </div>
  );
}
