import { useTranslations } from "next-intl";

/** Said instead of showing nothing, or old numbers without a date. */
export function Down() {
  const t = useTranslations("Search");
  return (
    <section className="gutter py-16 lg:py-24">
      <h1 className="title">{t("title")}</h1>
      <p className="mt-6 text-lg leading-snug">{t("down")}</p>
    </section>
  );
}
