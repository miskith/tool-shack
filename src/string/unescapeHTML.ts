const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00A0',
};

const HTML_ENTITY_PATTERN = /&(?:#[xX]([0-9a-fA-F]+)|#(\d+)|([a-zA-Z]+));/g;

/**
 * Unescape common named and numeric/hex HTML entities back into plain characters
 *
 * Runtime-agnostic: does not require a DOM.
 *
 * @param html HTML string containing entities
 * @returns Unescaped plain text
 */
export const unescapeHTML = (html: string): string =>
  html.replace(
    HTML_ENTITY_PATTERN,
    (match: string, hex?: string, dec?: string, named?: string): string => {
      if (hex !== undefined) {
        const codePoint = Number.parseInt(hex, 16);
        return codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
      }

      if (dec !== undefined) {
        const codePoint = Number.parseInt(dec, 10);
        return codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
      }

      if (named !== undefined && Object.hasOwn(NAMED_ENTITIES, named)) {
        return NAMED_ENTITIES[named]!;
      }

      return match;
    },
  );
