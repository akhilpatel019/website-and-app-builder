import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";

// Placeholder addresses: replace each href with the real Sand-Cast Industries profile.
const SOCIALS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/", icon: Linkedin },
  { name: "Instagram", href: "https://www.instagram.com/", icon: Instagram },
  { name: "Facebook", href: "https://www.facebook.com/", icon: Facebook },
  { name: "YouTube", href: "https://www.youtube.com/", icon: Youtube },
];

export function SocialLinks() {
  return (
    <ul className="flex items-center gap-3">
      {SOCIALS.map(({ name, href, icon: Icon }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Sand-Cast Industries on ${name}`}
            className="flex size-11 items-center justify-center rounded-full border border-border bg-background/40 text-foreground/80 backdrop-blur-sm transition-colors hover:border-primary hover:text-primary focus-visible:border-primary focus-visible:text-primary focus-visible:outline-hidden"
          >
            <Icon className="size-[18px]" strokeWidth={1.6} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
