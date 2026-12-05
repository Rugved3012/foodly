// FoOdLY domain model.
// Everything a user sees about a place must trace back to one of these records,
// and every number carries a `basis` so the UI can say how much to trust it.

export type CityKind = "city" | "destination";
export type LaunchStatus = "live" | "beta" | "coming-soon";

export interface City {
  id: string; // slug, e.g. "pune"
  name: string;
  kind: CityKind;
  state: string;
  tagline: string;
  blurb: string;
  status: LaunchStatus;
  /** For destinations: what to come here for. */
  highlights?: string[];
  accent: string; // hex
}

export type DishGroup = "street" | "main" | "world";

export interface Dish {
  id: string; // slug, e.g. "butter-chicken"
  name: string;
  group: DishGroup;
  description: string;
  /** Category glyph for the illustrated thumbnail (not a food photo). */
  glyph: string;
  accent: string; // hex
  aliases?: string[];
}

export type DataBasis =
  | "verified" // checked against a primary source, with a date
  | "editorial-estimate" // FoOdLY team's judgment, not yet verified
  | "community" // submitted by users, moderated
  | "live"; // from a live feed

export interface Photo {
  id: string;
  url: string;
  dishId?: string; // which dish it shows; photos without one are "place" photos
  caption?: string;
  credit: string; // who took / owns it
  sourceUrl: string; // where it was published
  license: string; // e.g. "Used with permission of the restaurant", "CC BY-SA 4.0"
  addedOn: string; // ISO date
}

export type CrowdLevel = "chill" | "moderate" | "packed" | "crazy";

export interface CrowdInfo {
  level: CrowdLevel;
  basis: DataBasis;
  note?: string;
  /** Optional 7x24 grid (Mon..Sun x 0..23) of 0..1 busy-ness, only when sourced. */
  weekly?: number[][];
  checkedOn?: string;
}

export interface CostForTwo {
  min: number;
  max: number;
  currency: "INR";
  basis: DataBasis;
  checkedOn?: string;
}

export interface Hours {
  text: string; // human-readable
  verified: boolean;
  checkedOn?: string;
}

export interface SocialLink {
  platform: "instagram" | "facebook" | "website" | "youtube" | "x" | "zomato" | "swiggy" | "eazydiner" | "magicpin" | "lbb" | "other";
  url: string;
  /** Run by the restaurant itself (vs a listing/directory page about it). */
  official: boolean;
  label?: string;
}

/**
 * A public post shown through the platform's own embed player. The content stays
 * hosted by Instagram/YouTube and credited to its owner; we never copy the image.
 */
export interface Embed {
  id: string;
  kind: "instagram" | "youtube";
  url: string;
  dishId?: string;
  credit: string; // account or channel name
  addedOn: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cityId: string;
  area?: string;
  address?: string;
  coordinates?: { lat: number; lng: number; verified: boolean };
  /** Text used for map search links when no verified place URL/coords exist. */
  mapsQuery: string;
  googleMapsUrl?: string;
  kind: "restaurant" | "stall" | "bakery" | "khanawal" | "cafe" | "dining-hall";
  costForTwo?: CostForTwo;
  crowd?: CrowdInfo;
  hours?: Hours;
  socials: SocialLink[];
  /** Supplementary only. Never an input to the FoOdLY score. */
  googleRating?: { value: number; count: number; checkedOn: string };
  photos: Photo[];
  embeds?: Embed[];
  tags: string[];
  researchStatus: "verified" | "partially-verified" | "needs-research";
  updatedOn: string;
}

export type EvidenceType =
  | "reddit"
  | "instagram"
  | "youtube"
  | "blog"
  | "news"
  | "community" // FoOdLY user submission (moderated)
  | "editorial"; // FoOdLY team pick, no external source attached

export type Sentiment = "positive" | "mixed" | "negative";

export interface Evidence {
  id: string;
  type: EvidenceType;
  /** Required for every type except editorial/community. */
  url?: string;
  title: string;
  /** Our own paraphrase. Never a fabricated quote. */
  summary: string;
  sentiment: Sentiment;
  /** Does it talk about THIS dish at THIS place (not just the place)? */
  dishSpecific: boolean;
  /** Written by someone local to the city? */
  local: boolean;
  /** Editorial strength 1..5, only for type "editorial". */
  editorialStrength?: number;
  capturedOn: string; // ISO date we collected it
  /** When the source itself was published (year-only dates are stored as YYYY-01-01). Drives recency. */
  publishedOn?: string;
  /** A human checked the URL and the summary. */
  verified: boolean;
}

export interface DishListing {
  id: string;
  restaurantId: string;
  dishId: string;
  cityId: string;
  /** What to order, e.g. "Mutton biryani". */
  signatureItem: string;
  why: string;
  evidence: Evidence[];
  /** Admin pin: force a position (null = algorithm decides). Shown as "Editor override". */
  pinnedRank?: number | null;
  updatedOn: string;
}

export interface CommunitySubmission {
  id: string;
  cityId: string;
  dishId: string;
  placeName: string;
  area?: string;
  mapsUrl?: string;
  experience: string;
  photoUrl?: string;
  photoOwnership?: "mine" | "permission";
  submittedBy?: string;
  status: "pending" | "approved" | "rejected";
  submittedOn: string;
}

export interface Database {
  cities: City[];
  dishes: Dish[];
  restaurants: Restaurant[];
  listings: DishListing[];
  submissions: CommunitySubmission[];
}
