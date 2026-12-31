/** A price, who asks it, and how many ads it comes from. */
export function Price({ amount, who, from }: { amount: string; who: string; from: string }) {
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
