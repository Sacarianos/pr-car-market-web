/** One tall column for each place in a picture. The one under the mouse shows it can be picked. */
export function Columns({ places }: { places: number }) {
  return (
    <div className="absolute inset-0 grid auto-cols-fr grid-flow-col">
      {Array.from({ length: places }, (_, place) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a column is its place
        <div key={place} className="cursor-pointer hover:bg-white" />
      ))}
    </div>
  );
}

/** Which column was tapped. */
export function placeOf(
  { clientX, currentTarget }: { clientX: number; currentTarget: Element },
  places: number,
) {
  const { left, width } = currentTarget.getBoundingClientRect();
  return Math.min(Math.max(Math.floor(((clientX - left) / width) * places), 0), places - 1);
}
