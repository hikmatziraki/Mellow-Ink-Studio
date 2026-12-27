/**
 * The Pin Kit: one printable, written for Pinterest.
 *
 * Rules the kit follows, so the copy never has to be fixed later:
 *  - no hyphen, no em dash, no en dash, ever
 *  - a title short enough for a pin (about 100 characters)
 *  - a description that says what it is, that it is free, and where it comes from
 *  - nothing invented: every line is built from the title, the description and
 *    the kind of sheet, all of which the studio wrote itself
 */

export type PinKind =
  | "calendar"
  | "tracker"
  | "wallpaper"
  | "print"
  | "sticker"
  | string;

/** The one place a dash is turned into a space. */
export function noDashes(text: string): string {
  return text
    .replace(/[-\u2013\u2014]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string, limit: number): string {
  const clean = noDashes(text);
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:]$/, "");
}

const KIND_WORDS: Record<string, string> = {
  calendar: "free printable calendar",
  tracker: "free habit tracker printable",
  wallpaper: "free phone wallpaper",
  print: "free printable art",
  sticker: "free sticker sheet",
};

const KIND_SHORT: Record<string, string> = {
  calendar: "Print it at home, one sheet for the whole month.",
  tracker: "One line a day, undated, so any month works.",
  wallpaper: "Save it to your phone and set it as wallpaper.",
  print: "Three drawings, made to be framed or pinned up.",
  sticker: "Twelve small drawings on one sheet, cut along the dots.",
};

const BOARD_WORDS: Record<string, string> = {
  calendar: "Free printables",
  tracker: "Habit trackers",
  wallpaper: "Wallpapers",
  print: "Printable art",
  sticker: "Sticker sheets",
};

const TAGS: Record<string, string[]> = {
  calendar: ["freeprintable", "printablecalendar", "planner", "paperlover"],
  tracker: ["habittracker", "freeprintable", "planner", "dailyhabits"],
  wallpaper: ["phonewallpaper", "freewallpaper", "inkdrawing", "minimalwallpaper"],
  print: ["printableart", "linedrawing", "freeprintable", "artprint"],
  sticker: ["printablestickers", "stickerart", "freeprintable", "journaling"],
};

export type PinKit = {
  title: string;
  description: string;
  alt: string;
  hashtags: string;
  link: string;
  imageLink: string;
  board: string;
  note: string;
};

export function pinKit(input: {
  title: string;
  description: string | null;
  altText: string;
  slug: string;
  study: PinKind;
  siteUrl: string;
  imageUrl: string | null;
}): PinKit {
  const kind = KIND_WORDS[input.study] ?? "free printable";
  const short = KIND_SHORT[input.study] ?? "Free to download and print at home.";
  const body = input.description ? noDashes(input.description) : short;

  const title = clip(`${input.title}, a ${kind}`, 100);

  const description = clip(
    `${body} ${short} Yours free from MellowInk Studio, drawn by hand in one ink line.`,
    480,
  );

  const tags = (TAGS[input.study] ?? ["freeprintable", "linedrawing"]).map((tag) => `#${tag}`);

  return {
    title,
    description,
    alt: clip(`${input.altText}, a ${kind} from MellowInk Studio`, 480),
    hashtags: tags.join(" "),
    // The tag is what lets the panel say "this visit came from Pinterest".
    link: `${input.siteUrl}/p/${input.slug}?utm_source=pinterest&utm_medium=pin`,
    imageLink: input.imageUrl ?? "",
    board: BOARD_WORDS[input.study] ?? "Free printables",
    note:
      "Pinterest likes a tall image. The preview here is 1 to 1.414, so it will be trimmed at the top and bottom when pinned. Nothing important sits there.",
  };
}
