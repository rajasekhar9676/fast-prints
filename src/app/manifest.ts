import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fast Prints Bengaluru",
    short_name: "Fast Prints",
    description:
      "Commercial digital printing, visiting cards, stickers, lanyards, ID cards, standees, banners, calendars & corporate gifting in BTM 2nd Stage, Bengaluru.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#f59e0b",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
