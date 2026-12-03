import type { Dictionary } from "@/i18n/dictionary";
import type { SectionLink } from "@/lib/section-links";
import type { ContactChannel } from "@/types/portfolio";
import CopyEmail from "./copy-email";
import PageSection from "./page-section";
import SectionHeading from "./section-heading";
import styles from "./contato.module.css";

interface ContatoProps {
  section: SectionLink;
  channels: ContactChannel[];
  email: string;
  dict: Dictionary;
  resume: string | null;
}

export default function Contato({
  section,
  channels,
  email,
  dict,
  resume,
}: ContatoProps) {
  const { contact } = dict;
  const profiles = channels.filter(
    (channel) => channel.href && channel.key !== "email",
  );
  return (
    <PageSection
      section={section}
      className={`section ${styles.contact} sheet`}
    >
      <div className="wrap">
        <SectionHeading section={section} title={contact.title} />
        <CopyEmail
          email={email}
          hint={contact.copyHint}
          confirmation={contact.copied}
        />
        <ul className={styles.contactLinks}>
          {profiles.map((channel) => (
            <li key={channel.key}>
              <a href={channel.href!} target="_blank" rel="noopener noreferrer">
                {channel.label}
                <span className="sr-only">{dict.newTab}</span>
                <span aria-hidden="true"> ↗</span>
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${email}`}>
              {contact.openMail}
              <span aria-hidden="true"> ↗</span>
            </a>
          </li>
          {resume && (
            <li>
              <a href={resume} download>
                {contact.resume}
                <span aria-hidden="true"> ↓</span>
              </a>
            </li>
          )}
        </ul>
      </div>
    </PageSection>
  );
}
