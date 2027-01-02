import { expect, test } from "vitest";
import { versionOf } from "@/lib/version";

test("a version is written as its maker does", () => {
  for (const [name, expected] of [
    ["CALLIGRAPHY", "Calligraphy"],
    ["XLE PREMIUM", "XLE Premium"],
    ["TRD OFF ROAD", "TRD Off Road"],
    ["TRD PRO", "TRD Pro"],
    ["BIG BEND", "Big Bend"],
    ["RUBICON 392", "Rubicon 392"],
    ["PRO 4X", "PRO-4X"],
    ["PRO X", "PRO-X"],
    ["EX L", "EX-L"],
    ["N LINE", "N Line"],
    ["30I", "30i"],
    ["M60I", "M60i"],
    ["350E", "350e"],
    ["GT3 RS", "GT3 RS"],
    ["2.5T", "2.5T"],
    ["SEL", "SEL"],
    ["SR5", "SR5"],
  ])
    expect(versionOf(name)).toBe(expected);
});
