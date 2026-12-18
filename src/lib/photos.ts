import blowout from "@/assets/blowout-round-brush.jpg.asset.json";
import hairWash from "@/assets/hair-wash-basin.jpg.asset.json";
import lilac from "@/assets/lilac-waves.jpg.asset.json";
import mensFade from "@/assets/mens-fade.jpg.asset.json";
import mensCut from "@/assets/mens-haircut.jpg.asset.json";
import chairs from "@/assets/salon-interior-chairs.jpg.asset.json";
import main from "@/assets/salon-interior-main.jpg.asset.json";
import mirrors from "@/assets/salon-interior-mirrors.jpg.asset.json";
import stations from "@/assets/salon-interior-stations.jpg.asset.json";
import shampoo from "@/assets/shampoo-station.jpg.asset.json";
import tools from "@/assets/styling-tools.jpg.asset.json";
import blowDry from "@/assets/stylist-blow-dry.jpg.asset.json";
import updo from "@/assets/updo-styling.jpg.asset.json";
import vivid from "@/assets/vivid-color.jpg.asset.json";

// Assets are served by Lovable, not by external hosts such as Vercel.
const assetUrl = (path: string) => new URL(path, "https://everest-hair-appointment-studio.lovable.app").href;

export type Photo = { src: string; alt: string; tall?: boolean };

export const PHOTOS = {
  main: { src: assetUrl(main.url), alt: "Bright salon floor with round mirrors and styling chairs" },
  stations: { src: assetUrl(stations.url), alt: "Row of styling stations in a sunlit salon" },
  mirrors: { src: assetUrl(mirrors.url), alt: "Salon wall with round mirrors and a styling chair" },
  chairs: { src: assetUrl(chairs.url), alt: "Styling chairs lined up in front of a wide mirror" },
  blowDry: { src: assetUrl(blowDry.url), alt: "Stylist blow-drying a client's hair" },
  blowout: { src: assetUrl(blowout.url), alt: "Blowout with a round brush" },
  updo: { src: assetUrl(updo.url), alt: "Stylist pinning an updo" },
  hairWash: { src: assetUrl(hairWash.url), alt: "Client having her hair washed at the basin" },
  shampoo: { src: assetUrl(shampoo.url), alt: "Stylist at the shampoo station", tall: true },
  mensCut: { src: assetUrl(mensCut.url), alt: "Men's scissor cut in progress" },
  mensFade: { src: assetUrl(mensFade.url), alt: "Barber finishing a men's fade", tall: true },
  vivid: { src: assetUrl(vivid.url), alt: "Vivid multi-tone hair color", tall: true },
  lilac: { src: assetUrl(lilac.url), alt: "Long lilac waves", tall: true },
  tools: { src: assetUrl(tools.url), alt: "Dryer, brushes and combs laid out" },
} satisfies Record<string, Photo>;

export const GALLERY: readonly Photo[] = [
  PHOTOS.main,
  PHOTOS.vivid,
  PHOTOS.blowDry,
  PHOTOS.mensCut,
  PHOTOS.lilac,
  PHOTOS.stations,
  PHOTOS.updo,
  PHOTOS.hairWash,
  PHOTOS.mensFade,
  PHOTOS.mirrors,
  PHOTOS.blowout,
  PHOTOS.shampoo,
  PHOTOS.chairs,
  PHOTOS.tools,
];
