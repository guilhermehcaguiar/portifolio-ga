import type { Dictionary } from "@/i18n/dictionary";
import styles from "./footer.module.css";

export default function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className={styles.siteFooter} data-site-footer>
      <div className={`wrap ${styles.siteFooterRow} mono muted`}>
        <p>© 2026 Guilherme Aguiar</p>
        <p className={styles.siteFooterHint}>{dict.footer.hint}</p>
        <a href="#inicio">{dict.footer.top} ↑</a>
      </div>
    </footer>
  );
}
