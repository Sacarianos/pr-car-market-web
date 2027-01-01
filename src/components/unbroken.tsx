/**
 * "Mercedes-Benz" and "F-150" stay in one line: a browser would break them at the
 * hyphen. Only with no room for the whole word, as with large letters, they still do.
 */
export function Unbroken({ children }: { children: string }) {
  return children.split(/(\S*-\S*)/).map((part, place) =>
    part.includes("-") ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: a part is its place
      <span key={place} className="inline-block max-w-full">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
