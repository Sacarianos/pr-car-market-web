import { useTranslations } from "next-intl";

/** It stays on top while you scroll, so every screenshot of a page with made-up numbers has it. */
export function SampleNotice() {
  const t = useTranslations("Sample");
  return (
    <p className="gutter sticky top-0 z-20 border-[#7f8ca3] border-b flex min-h-10 flex-wrap items-center gap-x-2 bg-ink py-1 text-paper max-[24rem]:text-[0.8125rem]">
      <b className="font-bold">{t("notice")}</b>
      <span className="max-sm:hidden">{t("more")}</span>
    </p>
  );
}
