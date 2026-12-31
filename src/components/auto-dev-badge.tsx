/**
 * The credit Auto.dev asks for beside its prices. The rules are in docs/decisions.md. The padding
 * is the empty space it needs on every side.
 */
export function AutoDevBadge() {
  return (
    <a href="https://auto.dev" className="block w-fit p-[10px]">
      {/* biome-ignore lint/performance/noImgElement: it has to come straight from Auto.dev */}
      <img
        // "www" and "anonymous" together keep Auto.dev from leaving a cookie on our visitors.
        src="https://www.auto.dev/badge/powered-by-light.svg"
        crossOrigin="anonymous"
        alt="Powered by Auto.dev"
        width="148"
        height="20"
      />
    </a>
  );
}
