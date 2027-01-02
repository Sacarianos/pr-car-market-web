/** "RAM 1500 TRD PRO" arrives in capitals. These are written in their own way. */
const OWN: Record<string, string> = {
  BIG: "Big",
  OFF: "Off",
  PRO: "Pro",
  "PRO 4X": "PRO-4X",
  "PRO X": "PRO-X",
  "EX L": "EX-L",
};

/** A version as its maker writes it: "CALLIGRAPHY" is "Calligraphy", and "XLT" stays. */
export const versionOf = (name: string) =>
  OWN[name] ??
  name
    .split(" ")
    .map((word) => {
      if (OWN[word]) return OWN[word];
      if (/^M?\d+[IE]$/.test(word)) return word.slice(0, -1) + word.slice(-1).toLowerCase();
      // Four letters or more are a word. Fewer are a code, like "SEL".
      return /^\p{Lu}{4,}$/u.test(word) ? word[0] + word.slice(1).toLowerCase() : word;
    })
    .join(" ");
