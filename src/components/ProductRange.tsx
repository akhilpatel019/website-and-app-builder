import { ArrowDownToLine, Cable, CircleDot, Nut, Zap } from "lucide-react";

const PRODUCTS = [
  { name: "Earthing", icon: ArrowDownToLine },
  { name: "Lightning Protection", icon: Zap },
  { name: "Conductors", icon: Cable },
  { name: "Fasteners", icon: Nut },
  { name: "Cable Glands", icon: CircleDot },
];

export function ProductRange() {
  return (
    <div className="mt-7">
      <p className="flex items-center gap-3 text-xs tracking-[0.24em] text-muted-foreground uppercase">
        Our range
        <span className="h-px flex-1 bg-linear-to-r from-border to-transparent" aria-hidden />
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {PRODUCTS.map(({ name, icon: Icon }) => (
          <li
            key={name}
            className="flex items-center gap-2 rounded-full border border-border bg-background/45 py-2 pr-4 pl-3 text-sm text-foreground/90 backdrop-blur-sm"
          >
            <Icon className="size-4 text-copper" strokeWidth={1.6} aria-hidden />
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
