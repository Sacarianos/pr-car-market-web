type Texts = { amount: string; who: string; from: string };

function OnePrice({ amount, who, from }: Texts) {
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <p className="figure text-[2.5rem] sm:text-5xl">{amount}</p>
      <p className="grow basis-32 text-sm leading-tight">
        <b className="block font-bold">{who}</b>
        {from}
      </p>
    </div>
  );
}

/** A price, who asks it, and how many ads it comes from. */
export function Price({
  roomFor,
  ...texts
}: Texts & {
  /** Longer texts that can take this place. Then it's as tall as they need, and nothing moves. */
  roomFor?: Texts;
}) {
  if (!roomFor) return <OnePrice {...texts} />;
  return (
    <div className="grid *:[grid-area:1/1]">
      <OnePrice {...texts} />
      <div className="invisible" aria-hidden="true">
        <OnePrice {...roomFor} />
      </div>
    </div>
  );
}
