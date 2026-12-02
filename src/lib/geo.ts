/**
 * Turns what the doctor pastes from Google Maps into coordinates for the map pin:
 * a Plus Code ("3W8M+QC2", optionally followed by the area name), a full Plus Code
 * ("8G2G3W8M+QC2") or plain coordinates ("30.0669, 30.9335").
 * Plus Code decoding follows the Open Location Code specification (Apache-2.0, Google).
 */

export type LatLng = { lat: number; lng: number };

const ALPHABET = "23456789CFGHJMPQRVWX";
const SEPARATOR_POSITION = 8;
const PAIR_RESOLUTIONS = [20, 1, 0.05, 0.0025, 0.000125];
const GRID_ROWS = 5;
const GRID_COLUMNS = 4;

/** Short codes are completed relative to the clinic's city. */
const SHEIKH_ZAYED: LatLng = { lat: 30.04, lng: 30.97 };

function decodeFull(code: string): LatLng | null {
  const clean = code.replace("+", "").replace(/0+$/, "");
  if (clean.length < 8 || (clean.length % 2 === 1 && clean.length < 10)) return null;
  let lat = -90;
  let lng = -180;
  let latRes = 0;
  let lngRes = 0;
  for (let i = 0; i < Math.min(clean.length, 10); i += 2) {
    const res = PAIR_RESOLUTIONS[i / 2]!;
    const a = ALPHABET.indexOf(clean[i]!);
    const b = ALPHABET.indexOf(clean[i + 1] ?? "");
    if (a < 0 || b < 0) return null;
    lat += a * res;
    lng += b * res;
    latRes = lngRes = res;
  }
  for (const ch of clean.slice(10)) {
    const d = ALPHABET.indexOf(ch);
    if (d < 0) return null;
    latRes /= GRID_ROWS;
    lngRes /= GRID_COLUMNS;
    lat += Math.floor(d / GRID_COLUMNS) * latRes;
    lng += (d % GRID_COLUMNS) * lngRes;
  }
  return { lat: lat + latRes / 2, lng: lng + lngRes / 2 };
}

/** The first `length` characters of the full code for a point. */
function encodePrefix({ lat, lng }: LatLng, length: number): string {
  let latV = lat + 90;
  let lngV = lng + 180;
  let out = "";
  for (let i = 0; out.length < length; i++) {
    const res = PAIR_RESOLUTIONS[i]!;
    const a = Math.floor(latV / res);
    const b = Math.floor(lngV / res);
    out += ALPHABET[a]! + ALPHABET[b]!;
    latV -= a * res;
    lngV -= b * res;
  }
  return out.slice(0, length);
}

function decodePlusCode(code: string, reference: LatLng): LatLng | null {
  const plus = code.indexOf("+");
  if (plus < 2 || plus > SEPARATOR_POSITION || plus % 2 === 1) return null;
  if (plus === SEPARATOR_POSITION) return decodeFull(code);

  // Short code: borrow the missing leading characters from the reference point, then
  // pick the neighbouring cell when that lands closer to the reference.
  const missing = SEPARATOR_POSITION - plus;
  const point = decodeFull(encodePrefix(reference, missing) + code);
  if (!point) return null;
  const resolution = PAIR_RESOLUTIONS[missing / 2 - 1]!;
  const half = resolution / 2;
  if (reference.lat + half < point.lat) point.lat -= resolution;
  else if (reference.lat - half > point.lat) point.lat += resolution;
  if (reference.lng + half < point.lng) point.lng -= resolution;
  else if (reference.lng - half > point.lng) point.lng += resolution;
  return point;
}

export function parseLocation(input: string | null | undefined, reference: LatLng = SHEIKH_ZAYED): LatLng | null {
  const text = (input ?? "")
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".")
    .replace(/،/g, ",");
  if (!text) return null;

  const coords = text.match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (coords) {
    const lat = Number(coords[1]);
    const lng = Number(coords[2]);
    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
  }

  const code = text.toUpperCase().match(/^([2-9CFGHJMPQRVWX]{2,8}\+[2-9CFGHJMPQRVWX]{0,7})/);
  return code ? decodePlusCode(code[1]!, reference) : null;
}

/** Google Maps embed (no API key), in the page's language. */
export function mapEmbedUrl({ lat, lng }: LatLng, locale: string) {
  return `https://maps.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}&z=16&hl=${locale}&output=embed`;
}
