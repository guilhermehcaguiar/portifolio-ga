import type { Dictionary } from "@/i18n/dictionary";

export default function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer-row mono muted">
        <p>© 2026 Guilherme Aguiar</p>
        <p className="site-footer-hint">{dict.footer.hint}</p>
        <a href="#inicio">{dict.footer.top} ↑</a>
      </div>
    </footer>
  );
}
