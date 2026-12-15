/**
 * The company name as the page heading: "SAND ⚡ CAST" in brushed light with a small bolt for
 * the hyphen, and INDUSTRIES spaced out beneath it. `strikes` counts the bolts so far: each
 * new one restarts the flash, so a streak of light crosses the name together with the lightning.
 */
export function CompanyName({ strikes }: { strikes: number }) {
  const struck = strikes > 0;
  return (
    <h1 aria-label="Sand-Cast Industries" className="name-reveal mt-5 w-fit max-w-full">
      <span
        key={strikes}
        aria-hidden
        className={`name-metal flex items-center font-display text-[clamp(2.6rem,12vw,3.75rem)] leading-none font-semibold tracking-[0.03em] uppercase sm:text-7xl ${struck ? "name-strike" : ""}`}
      >
        Sand
        <svg
          viewBox="0 0 24 40"
          className={`mx-[0.08em] h-[0.78em] w-auto shrink-0 text-primary ${struck ? "name-bolt-strike" : "name-bolt"}`}
          fill="currentColor"
        >
          <path d="M15.5 0 2 22h8.2L6.5 40 22 15.5h-8.6L15.5 0Z" />
        </svg>
        Cast
      </span>
      <span aria-hidden className="mt-3 flex items-center gap-4 sm:mt-4">
        <span className="h-px w-8 bg-linear-to-r from-transparent to-primary sm:w-12" />
        <span className="text-sm font-medium tracking-[0.62em] text-primary uppercase sm:text-lg">
          Industries
        </span>
        <span className="-ml-[0.62em] h-px flex-1 bg-linear-to-r from-primary to-transparent" />
      </span>
    </h1>
  );
}
