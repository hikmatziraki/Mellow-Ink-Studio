import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MellowInk Studio",
    short_name: "MellowInk",
    description: "Free printables: calendars, trackers, planners, prints, stickers and wallpapers, drawn in one ink line.",
    start_url: "/",
    display: "standalone",
    icons: [
      { src: "/brand/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    background_color: "#FFF9F5",
    theme_color: "#FFF9F5",
  };
}
