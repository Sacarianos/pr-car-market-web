import { useFormatter } from "next-intl";

/** Puerto Rico writes numbers the US way in both languages: $12,500. */
const number = (value: number) => value.toLocaleString("en-US");
const dollars = (value: number) => `$${number(value)}`;

export function useFormats() {
  const format = useFormatter();
  const day = (date: string, dateStyle: "long" | "medium") =>
    format.dateTime(new Date(date), { dateStyle, timeZone: "UTC" });
  return { number, dollars, day };
}
