import type { Dictionary } from "@/i18n/dictionary";
import type { ContactChannel } from "@/types/portfolio";
import CopyEmail from "./copy-email";
import SectionHeading from "./section-heading";

interface ContatoProps {
  channels: ContactChannel[];
  email: string;
  dict: Dictionary;
  resume: string | null;
}

export default function Contato({ channels, email, dict, resume }: ContatoProps) {
  const { contact } = dict;
  const profiles = channels.filter(
    (channel) => channel.href && channel.key !== "email",
  );
  return (
    <section
      id="contato"
      className="section contact sheet"
      aria-labelledby="contato-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <SectionHeading
          id="contato"
          index={6}
          label={contact.label}
          title={contact.title}
        />
        <CopyEmail
          email={email}
          label={contact.copy}
          hint={contact.copyHint}
          confirmation={contact.copied}
        />
        <ul className="contact-links">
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
    </section>
  );
}
