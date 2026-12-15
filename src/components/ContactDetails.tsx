import { Mail, MapPin, Phone } from "lucide-react";

const LABEL = "flex items-center gap-2 text-xs tracking-[0.24em] text-muted-foreground uppercase";
const LINK =
  "mt-2 inline-block text-sm text-foreground/90 underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:text-primary focus-visible:underline focus-visible:outline-hidden";

export function ContactDetails() {
  return (
    <address className="grid gap-5 rounded-2xl border border-border bg-background/50 px-5 py-4 not-italic backdrop-blur-md sm:grid-cols-[auto_auto_minmax(0,1fr)] sm:gap-10 md:px-7">
      <div>
        <p className={LABEL}>
          <Phone className="size-3.5 text-copper" aria-hidden />
          Phone
        </p>
        <a href="tel:+919898004161" className={LINK}>
          +91 98980 04161
        </a>
      </div>
      <div className="min-w-0">
        <p className={LABEL}>
          <Mail className="size-3.5 text-copper" aria-hidden />
          E-mail
        </p>
        <a href="mailto:info@sandcastindustries.com" className={`${LINK} break-all`}>
          info@sandcastindustries.com
        </a>
      </div>
      <div className="min-w-0">
        <p className={LABEL}>
          <MapPin className="size-3.5 text-copper" aria-hidden />
          Address
        </p>
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">
          Jay Industrial Park, Survey No. 23, Plot No. 1, Shed No. 1, Vavdi, Rajkot, Gujarat –
          360002, India
        </p>
      </div>
    </address>
  );
}
