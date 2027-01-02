import type AxeBuilder from "@axe-core/playwright";

/** Everything axe finds wrong. */
export async function unreadable(axe: AxeBuilder) {
  const { violations, incomplete } = await axe.analyze();
  // axe isn't sure about text in the same color as its background. We are: nobody can read it.
  const invisible = incomplete.filter(({ nodes }) =>
    nodes.some(({ any }) => any.some(({ data }) => data?.messageKey === "equalRatio")),
  );
  return [...violations, ...invisible].map(({ id, nodes }) => `${id}: ${nodes[0].html}`);
}
