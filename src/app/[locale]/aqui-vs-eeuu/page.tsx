import type { Metadata } from "next";
import { NextIntlClientProvider, useMessages, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AutoDevBadge } from "@/components/auto-dev-badge";
import { Down } from "@/components/down";
import { SampleNotice } from "@/components/sample-notice";
import { VersusList } from "@/components/versus-list";
import { signed, VersusLot } from "@/components/versus-lot";
import { getVersus, isSample } from "@/data/market";
import { FEW_HERE, OLDEST_COMPARED, type Ranked, type Uncompared, type Versus } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { versionOf } from "@/lib/version";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Versus");
  const gap = await getTranslations("Gap");
  return { title: t("title"), description: gap("compared") };
}

/** How many versions of a model a phone shows. */
const SHORT = 3;
const versionsOf = (versions: string[]) => versions.map(versionOf).join(", ");

const carOf = (one: Ranked | Uncompared) => ({ slug: slugOf(nameOf(one)), name: nameOf(one) });

function TheComparison({ compared, pricier, uncompared, others, updated }: Versus) {
  const t = useTranslations("Versus");
  const gapText = useTranslations("Gap");
  const { Versus: texts } = useMessages();
  const { number, day } = useFormats();
  const directionOf = (gap: number) => (gap > 0 ? "more" : gap < 0 ? "less" : "same");
  const change = (gap: number) =>
    t("change", { direction: directionOf(gap), percent: Math.abs(gap) });

  const turn = (direction: string, count: number) => t("turn", { direction, count });

  const write = (one: Ranked) => {
    const { body, gap, ads, versions, byDrive } = one;
    return {
      ...carOf(one),
      body,
      gap,
      adsHere: ads.here,
      drives: byDrive && [byDrive.two, byDrive.four].sort((a, b) => a - b),
      short: signed(gap),
      long: gapText("gap", { direction: directionOf(gap), percent: Math.abs(gap) }),
      ads: t("ads", { here: number(ads.here), us: number(ads.us) }),
      versions,
      compared: t("versions", { list: versionsOf(versions) }),
      // A phone shows only the first ones. One more takes as much room as saying that there is one.
      comparedShort:
        versions.length > SHORT + 1
          ? t("fewVersions", {
              list: versionsOf(versions.slice(0, SHORT)),
              more: versions.length - SHORT,
            })
          : undefined,
      unsure: [
        ...(ads.here < FEW_HERE ? [t("few")] : []),
        ...(byDrive ? [t("drive", { two: change(byDrive.two), four: change(byDrive.four) })] : []),
      ],
    };
  };

  return (
    <>
      <section className="gutter grid grid-cols-[minmax(0,1fr)] items-end gap-x-16 gap-y-10 pt-6 pb-14 lg:grid-cols-2 lg:pt-12 lg:pb-20">
        <div>
          <h1 className="title">
            {t.rich("headline", {
              pricier: number(pricier),
              all: number(compared.length),
              more: (words) => <span className="text-more">{words}</span>,
            })}
          </h1>
          <div className="mt-3 -ml-[10px]">
            <AutoDevBadge />
          </div>
          <p className="mt-3 max-w-[34em] leading-snug text-pretty lg:text-lg">
            {gapText("compared")} {t("since", { year: String(OLDEST_COMPARED) })}
          </p>
          <p className="mt-3 leading-snug">
            {t("fromHere", { real: String(!isSample), date: day(updated.here, "medium") })}
            <br />
            {t("fromUs", { date: day(updated.us, "medium") })}
          </p>
        </div>
        <VersusLot compared={compared} />
      </section>
      {/* The browser writes only the answer of a search. */}
      <NextIntlClientProvider
        messages={{
          Versus: {
            found: texts.found,
            notYet: texts.notYet,
            allYears: texts.allYears,
            older: texts.older,
          },
        }}
      >
        <VersusList
          cars={compared.map(write)}
          uncompared={(["versions_unknown", "few_matches"] as const).map((reason) => ({
            reason: t(reason),
            cars: uncompared.filter((one) => one.reason === reason).map(carOf),
          }))}
          turns={{
            more: turn("more", pricier),
            same: turn("same", compared.filter(({ gap }) => gap === 0).length),
            less: turn("less", compared.filter(({ gap }) => gap < 0).length),
          }}
          others={{
            reason: t("no_row"),
            count: t("others", { count: others.length }),
            names: others.map(nameOf),
          }}
          texts={{
            list: t("list"),
            search: t("search"),
            sort: t("sort"),
            pricier: t("byPricier"),
            cheaper: t("byCheaper"),
            ads: t("byAds"),
            name: t("byName"),
            none: t("none"),
            close: t("close"),
            closeBelow: t("closeBelow"),
            any: t("any"),
            without: t("without"),
            cheaperHere: gapText("cheaper"),
            pricierHere: gapText("pricier"),
          }}
        />
      </NextIntlClientProvider>
    </>
  );
}

export default async function HereVsUs() {
  const versus = await getVersus();
  if (!versus) return <Down />;
  return (
    <>
      {isSample && <SampleNotice />}
      <TheComparison {...versus} />
    </>
  );
}
