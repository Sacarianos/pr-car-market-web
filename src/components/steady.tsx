/**
 * A headline that changes with the car. It has room for the longest one, so the picture under it
 * doesn't move away from the finger on it.
 */
export function Steady({ shown, all }: { shown: string; all: string[] }) {
  // Two texts that are as long only differ in their numbers, and those are as wide.
  const longest = [...new Map(all.map((text) => [text.length, text])).values()]
    .sort((a, b) => b.length - a.length)
    .slice(0, 6);
  return (
    <div className="chart-title grid *:[grid-area:1/1]">
      <h2>{shown}</h2>
      {longest.map((text) => (
        <p key={text} aria-hidden="true" className="invisible">
          {text}
        </p>
      ))}
    </div>
  );
}
