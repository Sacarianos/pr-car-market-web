import { useFormatter } from "next-intl";

/** Puerto Rico writes numbers the US way in both languages: $12,500. */
const number = (value: number) => value.toLocaleString("en-US");
const dollars = (value: number) => `$${number(value)}`;

export function useFormats() {
  const format = useFormatter();
  const day = (date: string, dateStyle: "long" | "medium") => {
    const text = format.dateTime(new Date(date), { dateStyle, timeZone: "UTC" });
    // A short date stays in one line. A long one doesn't fit there with large letters.
    return dateStyle === "medium" ? text.replaceAll(" ", "\u00a0") : text;
  };
  return { number, dollars, day };
}
