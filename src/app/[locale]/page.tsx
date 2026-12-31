import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("Home");
  return (
    <div className="my-auto flex flex-col gap-8">
      <h1 className="headline max-w-[9em]">{t("title")}</h1>
      <p className="max-w-[34em] text-xl">{t("intro")}</p>
      <p className="font-semibold text-muted">{t("soon")}</p><a href="/precios">x</a>
    </div>
  );
}
