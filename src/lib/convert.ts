import type { MediaItem } from "./types";
import type { RawMediaItem } from "./schemas";

export function convertRawItem(raw: RawMediaItem): MediaItem {
  const [day, month, year] = raw.datum.split(".");
  const date = `${year}-${month}-${day}`;
  return {
    id: Number(raw.bildnummer),
    description: raw.suchtext,
    credits: raw.fotografen.split(" / "),
    date,
    dateTimestamp: new Date(date).getTime(),
    height: Number(raw.hoehe) || 0,
    width: Number(raw.breite) || 0,
  };
}
