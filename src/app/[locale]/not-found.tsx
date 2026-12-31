import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Missing() {
  const t = useTranslations("Missing");
  return (
    <div className="gutter my-auto flex flex-col gap-8 pb-16">
      <h1 className="headline max-w-[9em]">{t("title")}</h1>
      <p className="max-w-[34em] text-xl">{t("help")}</p>
      <Link href="/" className="self-start py-3 font-semibold underline">
        {t("home")}
      </Link>
    </div>
  );
}
