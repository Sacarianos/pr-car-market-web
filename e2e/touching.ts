import type { Locator } from "@playwright/test";

/** Every two texts in a picture that touch: "$23,900 and $26,300". */
export function touching(picture: Locator): Promise<string[]> {
  return picture.evaluate((all) => {
    // The letters themselves: the box of a line is as wide as its column.
    const texts = document.createTreeWalker(all, NodeFilter.SHOW_TEXT);
    const boxes: { says: string | null; box: DOMRect }[] = [];
    while (texts.nextNode()) {
      const text = texts.currentNode;
      if (!text.parentElement?.checkVisibility({ visibilityProperty: true })) continue;
      // Only for screen readers.
      if (text.parentElement.closest(".sr-only")) continue;
      const letters = document.createRange();
      letters.selectNodeContents(text);
      for (const box of letters.getClientRects()) boxes.push({ says: text.textContent, box });
    }
    return boxes.flatMap((a, at) =>
      boxes
        .slice(at + 1)
        .filter(
          (b) =>
            a.box.left < b.box.right + 2 &&
            b.box.left < a.box.right + 2 &&
            a.box.top < b.box.bottom - 2 &&
            b.box.top < a.box.bottom - 2,
        )
        .map((b) => `${a.says} and ${b.says}`),
    );
  });
}
