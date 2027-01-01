/**
 * "Mercedes-Benz" and "F-150" stay in one line: a browser would break them at the
 * hyphen. Only with no room for the whole word, as with large letters, they still do. A block doesn't get the line
 * under a link, so it asks for it.
 */
export function Unbroken({ children }: { children: string }) {
  return children.split(/(\S*-\S*)/).map((part, place) =>
    part.includes("-") ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: a part is its place
      <span key={place} className="inline-block max-w-full [text-decoration:inherit]">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
