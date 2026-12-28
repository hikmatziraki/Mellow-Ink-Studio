/**
 * Who was reading, said plainly.
 *
 * Three facts, each from a real source, never from a guess:
 *
 *   country  the network the visit arrived on. The host reads it and hands it
 *            over in a header, so the studio never sees an address.
 *   device   the browser's own name for itself.
 *   browser  the same, narrowed to the program that opened the page.
 *
 * When a value did not arrive, the answer is `Not recorded`. An empty field is
 * a fact; a filled in guess is not, and the panel is not allowed to invent one.
 */

export const NOT_RECORDED = "Not recorded";

/** "T1" and the like are real codes, so they are kept rather than thrown away. */
type Named = Intl.DisplayNames | null;

let names: Named | undefined;

function regionNames(): Named {
  if (names !== undefined) return names;
  try {
    names = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    names = null;
  }
  return names;
}

/** An ISO country code into its English name. The code is the fallback, not a story. */
export function countryName(code?: string | null): string | null {
  const clean = code?.trim().toUpperCase();
  if (!clean || !/^[A-Z0-9]{2,3}$/.test(clean)) return null;
  const lookup = regionNames();
  if (!lookup) return clean;
  try {
    const name = lookup.of(clean);
    // Intl answers "Unknown Region" for a code it cannot place. That is not a
    // country, so it becomes the honest gap rather than a sentence in a table.
    if (!name || name === clean) return clean;
    if (/^unknown/i.test(name)) return null;
    return name;
  } catch {
    return clean;
  }
}

/** For a table: the name when there is one, otherwise the honest gap. */
export function countryLabel(code?: string | null): string {
  return countryName(code) ?? NOT_RECORDED;
}

/** Tablet, Mobile, Desktop. A browser that says nothing gets no label. */
export function deviceOf(ua?: string | null): string | null {
  const text = ua?.trim();
  if (!text) return null;
  if (/ipad|tablet|playbook|silk|kindle/i.test(text)) return "Tablet";
  // An Android tablet calls itself Android and leaves out the word Mobile.
  if (/android/i.test(text) && !/mobile/i.test(text)) return "Tablet";
  if (/mobi|iphone|ipod|android|windows phone|blackberry|opera mini/i.test(text)) return "Mobile";
  return "Desktop";
}

/** The program that rendered the page, in the order that keeps them apart. */
export function browserOf(ua?: string | null): string | null {
  const text = ua?.trim();
  if (!text) return null;
  if (/edgios|edga\/|edg\//i.test(text)) return "Edge";
  if (/opr\/|opera mini|opera\//i.test(text)) return "Opera";
  if (/samsungbrowser/i.test(text)) return "Samsung Internet";
  if (/yabrowser/i.test(text)) return "Yandex";
  if (/fxios|firefox\//i.test(text)) return "Firefox";
  if (/crios|chrome\/|chromium/i.test(text)) return "Chrome";
  if (/safari\//i.test(text)) return "Safari";
  return "Other browser";
}

/* ── the tables in the panel ──────────────────────────────────────────── */

export type VisitorEvent = {
  type: string;
  country?: string | null;
  device?: string | null;
  browser?: string | null;
};

export type VisitorRow = { label: string; visits: number };

function tally(events: VisitorEvent[], labelOf: (event: VisitorEvent) => string): VisitorRow[] {
  const map = new Map<string, number>();
  for (const event of events) {
    if (event.type !== "page_view") continue;
    const label = labelOf(event);
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([label, visits]) => ({ label, visits }))
    .sort((a, b) => b.visits - a.visits || a.label.localeCompare(b.label));
}

/** Page views per country. `Not recorded` stays in, so the rows add up to the total. */
export function countryRows(events: VisitorEvent[]): VisitorRow[] {
  return tally(events, (event) => countryLabel(event.country));
}

export function deviceRows(events: VisitorEvent[]): VisitorRow[] {
  return tally(events, (event) => event.device?.trim() || NOT_RECORDED);
}

export function browserRows(events: VisitorEvent[]): VisitorRow[] {
  return tally(events, (event) => event.browser?.trim() || NOT_RECORDED);
}
