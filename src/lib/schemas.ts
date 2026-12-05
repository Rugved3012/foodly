import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes").min(2).max(80);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const basis = z.enum(["verified", "editorial-estimate", "community", "live"]);

export const PhotoSchema = z.object({
  id: z.string().min(1),
  url: z.string().url(),
  dishId: z.string().optional(),
  caption: z.string().max(200).optional(),
  credit: z.string().min(2, "Photo credit is required"),
  sourceUrl: z.string().url("Source URL is required"),
  license: z.string().min(3, "Licence / permission is required"),
  addedOn: date,
});

export const EmbedSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(["instagram", "youtube"]),
    url: z.string().url(),
    dishId: z.string().optional(),
    credit: z.string().min(2, "Credit the account or channel"),
    addedOn: date,
  })
  .refine((e) => (e.kind === "instagram" ? /^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[\w-]+/.test(e.url) : /^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]+/.test(e.url)), {
    message: "Use a public Instagram post/reel URL or a YouTube video URL",
    path: ["url"],
  });

export const RestaurantSchema = z.object({
  id: slug,
  name: z.string().min(2).max(120),
  cityId: slug,
  area: z.string().max(80).optional(),
  address: z.string().max(300).optional(),
  coordinates: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), verified: z.boolean() }).optional(),
  mapsQuery: z.string().min(2).max(200),
  googleMapsUrl: z.string().url().optional(),
  kind: z.enum(["restaurant", "stall", "bakery", "khanawal", "cafe", "dining-hall"]),
  costForTwo: z.object({ min: z.number().int().nonnegative(), max: z.number().int().nonnegative(), currency: z.literal("INR"), basis, checkedOn: date.optional() }).refine((c) => c.max >= c.min, "Max must be ≥ min").optional(),
  crowd: z.object({ level: z.enum(["chill", "moderate", "packed", "crazy"]), basis, note: z.string().max(200).optional(), weekly: z.array(z.array(z.number().min(0).max(1)).length(24)).length(7).optional(), checkedOn: date.optional() }).optional(),
  hours: z.object({ text: z.string().min(1).max(200), verified: z.boolean(), checkedOn: date.optional() }).optional(),
  socials: z.array(z.object({ platform: z.enum(["instagram", "facebook", "website", "youtube", "x", "zomato", "swiggy", "eazydiner", "magicpin", "lbb", "other"]), url: z.string().url(), official: z.boolean(), label: z.string().max(80).optional() })),
  embeds: z.array(EmbedSchema).optional(),
  googleRating: z.object({ value: z.number().min(0).max(5), count: z.number().int().nonnegative(), checkedOn: date }).optional(),
  photos: z.array(PhotoSchema),
  tags: z.array(z.string().max(40)),
  researchStatus: z.enum(["verified", "partially-verified", "needs-research"]),
  updatedOn: date,
});

export const EvidenceSchema = z
  .object({
    id: z.string().min(1),
    type: z.enum(["reddit", "instagram", "youtube", "blog", "news", "community", "editorial"]),
    url: z.string().url().optional(),
    title: z.string().min(2).max(200),
    summary: z.string().min(5).max(600),
    sentiment: z.enum(["positive", "mixed", "negative"]),
    dishSpecific: z.boolean(),
    local: z.boolean(),
    editorialStrength: z.number().int().min(1).max(5).optional(),
    capturedOn: date,
    publishedOn: date.optional(),
    verified: z.boolean(),
  })
  .refine((e) => ["editorial", "community"].includes(e.type) || !!e.url, { message: "External evidence needs a source URL", path: ["url"] })
  .refine((e) => !(e.type === "editorial" && e.verified), { message: "Editorial picks can't be marked verified", path: ["verified"] });

export const ListingSchema = z.object({
  id: z.string().min(3),
  restaurantId: slug,
  dishId: slug,
  cityId: slug,
  signatureItem: z.string().min(2).max(120),
  why: z.string().min(5).max(500),
  evidence: z.array(EvidenceSchema),
  pinnedRank: z.number().int().min(1).nullable().optional(),
  updatedOn: date,
});

export const CitySchema = z.object({
  id: slug,
  name: z.string().min(2),
  kind: z.enum(["city", "destination"]),
  state: z.string(),
  tagline: z.string(),
  blurb: z.string(),
  status: z.enum(["live", "beta", "coming-soon"]),
  highlights: z.array(z.string()).optional(),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export const DishSchema = z.object({
  id: slug,
  name: z.string().min(2),
  group: z.enum(["street", "main", "world"]),
  description: z.string(),
  glyph: z.string().min(1).max(8),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  aliases: z.array(z.string()).optional(),
});

export const RankingSchema = z.object({
  weights: z.object({
    dishSpecific: z.number().min(0).max(1),
    consistency: z.number().min(0).max(1),
    localAuthenticity: z.number().min(0).max(1),
    independence: z.number().min(0).max(1),
    socialCoverage: z.number().min(0).max(1),
    enthusiastPopularity: z.number().min(0).max(1),
    evidenceQuality: z.number().min(0).max(1),
  }),
  editorialFactor: z.number().min(0).max(1),
  unverifiedFactor: z.number().min(0).max(1),
  halfLifeDays: z.number().int().min(30).max(3650),
  saturation: z.number().min(1).max(50),
  confidence: z.object({ high: z.number().min(0).max(1), medium: z.number().min(0).max(1) }),
});
