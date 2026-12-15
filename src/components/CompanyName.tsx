/**
 * The company name as the page heading. `strikes` counts the bolts so far: each new one
 * restarts the flash, so the name lights up together with the lightning.
 */
export function CompanyName({ strikes }: { strikes: number }) {
  return (
    <h1 className="name-reveal mt-5 font-display text-5xl leading-[0.95] font-semibold tracking-[0.04em] uppercase sm:text-6xl lg:text-7xl">
      <span key={strikes} className={strikes > 0 ? "name-strike block" : "block"}>
        Sand-Cast <span className="block text-primary">Industries</span>
      </span>
    </h1>
  );
}
