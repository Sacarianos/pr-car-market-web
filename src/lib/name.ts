/** A car is always written with who makes it: "Toyota Corolla". */
export const nameOf = ({ make, model }: { make: string; model: string }) => `${make} ${model}`;
