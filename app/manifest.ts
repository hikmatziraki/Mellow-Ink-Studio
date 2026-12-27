import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MellowInk Studio",
    short_name: "MellowInk",
    description: "Slow line-art printables: free calendars, wallpapers and small paper goods.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF9F5",
    theme_color: "#9E0B0F",
  };
}
