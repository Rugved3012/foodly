// Generates the dev JSON store in /data.
//
// HONESTY RULES FOR THIS SEED
// - Only well-known, long-standing places are listed. No invented restaurants.
// - No addresses or coordinates are guessed: map links use a search query by name + city.
// - Every listing carries exactly one "editorial" evidence item with NO url. The ranking
//   engine treats that as weak evidence, so every seeded position shows as provisional.
// - Bills and crowd levels are "editorial-estimate" and labelled as such in the UI.
// - No photos are seeded. Photos must be added with credit, source URL and licence.
// Run: node scripts/seed.mjs   (overwrites cities/dishes/restaurants/listings, keeps submissions)

import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "data");
if (!existsSync(DIR)) mkdirSync(DIR);
const TODAY = "2026-12-05";

const cities = [
  {
    id: "pune",
    name: "Pune",
    kind: "city",
    state: "Maharashtra",
    tagline: "Peth lanes, Camp bakeries, FC Road breakfasts.",
    blurb:
      "Our launch city. From Sadashiv Peth biryani to Camp's old bakeries, Pune hides its best plates in places that never chase ratings.",
    status: "live",
    accent: "#E8432E",
  },
  {
    id: "mumbai",
    name: "Mumbai",
    kind: "city",
    state: "Maharashtra",
    tagline: "Vada pav at the station, berry pulao at noon, seafood after dark.",
    blurb: "The city that eats standing up. Street legends, Irani cafés and coastal kitchens.",
    status: "beta",
    accent: "#F2A516",
  },
  {
    id: "diveagar",
    name: "Diveagar",
    kind: "destination",
    state: "Maharashtra · Raigad coast",
    tagline: "Konkan coast. Fish thali. Slow afternoons.",
    blurb:
      "A quiet beach village on the Raigad coast. Come for the sea, stay for home-style Konkani fish thalis served in family-run khanawals.",
    status: "beta",
    highlights: ["Konkani fish thali", "Fresh catch of the day", "Sol kadhi", "Home-style khanawals"],
    accent: "#1E8C93",
  },
];

const dishes = [
  // Street
  ["vada-pav", "Vada Pav", "street", "🥔", "#E8432E", "Maharashtra's pocket-sized hero: spiced potato vada, soft pav, fiery chutney.", ["wada pav", "vadapav"]],
  ["pani-puri", "Pani Puri", "street", "🫧", "#2FA36B", "Crisp puris, tangy mint water, the one-bite flavour bomb.", ["golgappa", "puchka"]],
  ["pav-bhaji", "Pav Bhaji", "street", "🧈", "#F26B1D", "Buttery mashed-veg bhaji with toasted pav. Extra butter is a lifestyle.", []],
  ["chole-bhature", "Chole Bhature", "street", "🫓", "#D9831F", "Puffed bhature and slow-cooked chole, North India's weekend ritual.", []],
  ["shawarma", "Shawarma", "street", "🌯", "#B5651D", "Spit-roasted meat, garlic toum, wrapped tight. Late-night essential.", []],
  ["momos", "Momos", "street", "🥟", "#C94F7C", "Steamed or fried dumplings with that red-hot chutney.", ["dumplings"]],
  // Mains
  ["butter-chicken", "Butter Chicken", "main", "🍗", "#E2572B", "Tandoor-charred chicken in a silky tomato-butter makhani gravy.", ["murgh makhani", "chicken makhani"]],
  ["tandoori-chicken", "Tandoori Chicken & Kebabs", "main", "🔥", "#C0392B", "Yoghurt-marinated, clay-oven blistered, smoky to the bone.", ["kebab", "tikka"]],
  ["chicken-thali", "Chicken Thali", "main", "🍛", "#D35400", "Full-plate chicken meals: sukka, rassa, bhakri and all the sides.", []],
  ["mutton-thali", "Mutton Thali", "main", "🥘", "#8E3B2E", "Kolhapuri-style mutton thalis with tambda and pandhra rassa.", ["tambda rassa", "pandhra rassa"]],
  ["mutton-specialties", "Mutton Specialties", "main", "🍖", "#7A2E1F", "Nihari, raan, kheema, dhansak: the slow-cooked mutton greats.", ["kheema", "nihari", "dhansak"]],
  ["biryani", "Biryani", "main", "🍚", "#E0A21B", "Layered rice, meat and spice. Every city has its war over it.", ["biriyani"]],
  ["soya-chaap", "Soya Chaap", "main", "🌿", "#6B8E23", "Delhi's vegetarian tandoor star, malai or masala.", []],
  ["north-indian-meal", "Proper North Indian Meal", "main", "🍽️", "#A0522D", "Dal makhani, paneer, rotis off the tandoor. The full spread.", []],
  ["south-indian", "South Indian", "main", "🥞", "#E5B53A", "Dosas, idlis, vadas, filter coffee. Breakfast of champions.", ["dosa", "idli", "uttapam"]],
  ["bengali", "Bengali Cuisine", "main", "🐟", "#C4512E", "Kosha mangsho, shorshe ilish, mishti doi. Bengal on a plate.", []],
  ["jain-food", "Jain Food", "main", "🥗", "#5E9E5A", "No onion, no garlic, no root veg, and absolutely no compromise on taste.", ["jain"]],
  ["veg-thali", "Veg Thali", "main", "🟢", "#4E8F3A", "Unlimited Maharashtrian and Gujarati thalis: the full vegetarian spread.", ["maharashtrian thali", "gujarati thali"]],
  ["fish-thali", "Fish Thali", "main", "🐠", "#1E8C93", "Konkani and Malvani thalis: fried fish, curry, rice, sol kadhi.", ["malvani", "konkani thali"]],
  // World
  ["burgers", "Burgers", "world", "🍔", "#C0392B", "Smash, stacked or old-school. Juicy, messy, worth it.", []],
  ["pizza", "Pizza", "world", "🍕", "#E74C3C", "Wood-fired, Neapolitan or local-style loaded slices.", []],
  ["pasta", "Pasta", "world", "🍝", "#E67E22", "Fresh, al dente, sauced right.", []],
  ["cakes-desserts", "Cakes & Desserts", "world", "🍰", "#D96C9C", "Old bakeries and new patisseries. Mawa cakes to cheesecakes.", ["bakery", "dessert"]],
  ["gelato", "Gelato & Ice Cream", "world", "🍨", "#8E6CC9", "Dense, silky gelato and the city's classic ice-cream counters.", ["ice cream"]],
  ["seafood", "Seafood", "world", "🦐", "#1F6F8B", "Coastal curries, rava fry, butter-garlic crab. Freshness is everything.", ["fish", "prawns", "crab"]],
].map(([id, name, group, glyph, accent, description, aliases]) => ({ id, name, group, glyph, accent, description, aliases }));

// [id, name, cityId, area|null, kind, [min,max]|null, crowd|null, crowdNote, tags]
const places = [
  // PUNE
  ["pune-garden-vada-pav", "Garden Vada Pav Centre", "pune", "Camp", "stall", [60, 120], "packed", "Queues are commonly reported in the evenings.", ["street", "legend"]],
  ["pune-joshi-wadewale", "Joshi Wadewale", "pune", null, "stall", [60, 120], "moderate", null, ["street", "chain"]],
  ["pune-sp-biryani", "SP's Biryani House", "pune", "Sadashiv Peth", "restaurant", [500, 800], "packed", "Known for waits at peak lunch and dinner hours.", ["old-pune"]],
  ["pune-dorabjee", "Dorabjee & Sons", "pune", "Camp", "restaurant", [600, 1000], "moderate", null, ["parsi", "heritage"]],
  ["pune-blue-nile", "Blue Nile", "pune", "Camp", "restaurant", [700, 1100], "moderate", null, ["heritage"]],
  ["pune-george", "George Restaurant", "pune", "Camp", "restaurant", [600, 1000], "moderate", null, ["heritage"]],
  ["pune-kayani", "Kayani Bakery", "pune", "Camp", "bakery", [200, 500], "crazy", "Famous for queues, and for selling out early.", ["bakery", "heritage"]],
  ["pune-german-bakery", "German Bakery", "pune", "Koregaon Park", "cafe", [500, 900], "moderate", null, ["cafe"]],
  ["pune-marzorin", "Marz-o-rin", "pune", "Camp", "cafe", [300, 600], "moderate", null, ["cafe", "heritage"]],
  ["pune-vaishali", "Vaishali", "pune", "FC Road", "restaurant", [300, 600], "packed", "Morning and weekend waits are part of the ritual.", ["breakfast", "student-favourite"]],
  ["pune-rupali", "Rupali", "pune", "FC Road", "restaurant", [250, 500], "packed", null, ["breakfast"]],
  ["pune-wadeshwar", "Wadeshwar", "pune", "FC Road", "restaurant", [250, 500], "moderate", null, ["breakfast"]],
  ["pune-shreyas", "Shreyas", "pune", "Deccan", "restaurant", [600, 900], "packed", "Weekend lunch is the busiest slot.", ["thali", "maharashtrian", "veg"]],
  ["pune-durvankur", "Durvankur Dining Hall", "pune", "Sadashiv Peth", "dining-hall", [600, 900], "moderate", null, ["thali", "veg"]],
  ["pune-nisarga", "Nisarga", "pune", null, "restaurant", [900, 1500], "moderate", null, ["malvani", "seafood"]],
  // MUMBAI
  ["mumbai-ashok-vada-pav", "Ashok Vada Pav", "mumbai", "Dadar", "stall", [40, 100], "crazy", "Lunchtime rush near Kirti College is well known.", ["street", "legend"]],
  ["mumbai-sardar-pav-bhaji", "Sardar Pav Bhaji", "mumbai", "Tardeo", "restaurant", [300, 600], "packed", null, ["street", "legend"]],
  ["mumbai-elco", "Elco Pani Puri Centre", "mumbai", "Bandra", "stall", [150, 350], "packed", null, ["street"]],
  ["mumbai-bademiya", "Bademiya", "mumbai", "Colaba", "stall", [500, 900], "packed", "Late-night crowd.", ["late-night", "kebabs"]],
  ["mumbai-delhi-darbar", "Jaffer Bhai's Delhi Darbar", "mumbai", null, "restaurant", [700, 1200], "moderate", null, ["mughlai"]],
  ["mumbai-britannia", "Britannia & Co.", "mumbai", "Ballard Estate", "restaurant", [1000, 1600], "packed", "Lunch only; queues at peak.", ["parsi", "heritage"]],
  ["mumbai-cafe-madras", "Café Madras", "mumbai", "Matunga", "restaurant", [300, 600], "packed", null, ["breakfast", "heritage"]],
  ["mumbai-ram-ashraya", "Ram Ashraya", "mumbai", "Matunga", "restaurant", [250, 500], "packed", null, ["breakfast"]],
  ["mumbai-thaker", "Shree Thaker Bhojanalay", "mumbai", "Kalbadevi", "dining-hall", [1000, 1600], "moderate", null, ["thali", "veg", "gujarati"]],
  ["mumbai-trishna", "Trishna", "mumbai", "Fort", "restaurant", [2500, 4000], "moderate", null, ["seafood"]],
  ["mumbai-mahesh", "Mahesh Lunch Home", "mumbai", "Fort", "restaurant", [1800, 3000], "moderate", null, ["seafood", "mangalorean"]],
  ["mumbai-gajalee", "Gajalee", "mumbai", "Vile Parle", "restaurant", [1800, 3000], "moderate", null, ["seafood", "malvani"]],
  ["mumbai-k-rustom", "K. Rustom & Co.", "mumbai", "Churchgate", "stall", [150, 300], "moderate", null, ["ice-cream", "heritage"]],
  // DIVEAGAR (requested listing; details pending verification)
  ["diveagar-rane-bandhu", "Rane Bandhu Khanawal", "diveagar", null, "khanawal", null, null, null, ["konkani", "seafood", "featured"]],
];

const restaurants = places.map(([id, name, cityId, area, kind, cost, crowd, crowdNote, tags]) => {
  const city = cities.find((c) => c.id === cityId).name;
  return {
    id,
    name,
    cityId,
    ...(area ? { area } : {}),
    mapsQuery: `${name}${area ? `, ${area}` : ""}, ${city}`,
    kind,
    ...(cost ? { costForTwo: { min: cost[0], max: cost[1], currency: "INR", basis: "editorial-estimate" } } : {}),
    ...(crowd ? { crowd: { level: crowd, basis: "editorial-estimate", ...(crowdNote ? { note: crowdNote } : {}) } } : {}),
    socials: [],
    photos: [],
    tags,
    researchStatus: "needs-research",
    updatedOn: TODAY,
  };
});

// [restaurantId, dishId, signatureItem, why, editorialStrength 1..5]
const picks = [
  ["pune-garden-vada-pav", "vada-pav", "Vada pav", "A Camp institution for vada pav, often named when Punekars argue about the city's best.", 5],
  ["pune-joshi-wadewale", "vada-pav", "Vada pav", "A long-running Pune vada pav name with multiple outlets; consistent and easy to find.", 3],
  ["pune-sp-biryani", "biryani", "Mutton biryani", "Old-Pune biryani house that comes up whenever Pune biryani is discussed.", 5],
  ["pune-dorabjee", "biryani", "Mutton biryani", "Heritage Parsi-run restaurant in Camp, around for generations.", 3],
  ["pune-dorabjee", "mutton-specialties", "Mutton dhansak", "Parsi classics, dhansak in particular, at one of Camp's oldest eateries.", 4],
  ["pune-blue-nile", "biryani", "Chicken biryani", "A Camp biryani stalwart with a loyal following.", 4],
  ["pune-george", "biryani", "Biryani", "Old Camp restaurant known for Mughlai food and biryani.", 3],
  ["pune-kayani", "cakes-desserts", "Mawa cake & Shrewsbury biscuits", "The bakery Punekars send boxes of to relatives abroad.", 5],
  ["pune-german-bakery", "cakes-desserts", "Cakes & pastries", "A Koregaon Park landmark café and bakery.", 3],
  ["pune-marzorin", "cakes-desserts", "Desserts", "A Camp café generations of Punekars grew up with.", 3],
  ["pune-vaishali", "south-indian", "SPDP & dosa", "FC Road's breakfast address and a student rite of passage.", 5],
  ["pune-rupali", "south-indian", "Dosa & idli", "Vaishali's FC Road neighbour with its own loyal camp.", 4],
  ["pune-wadeshwar", "south-indian", "Dosa", "FC Road South Indian spot often listed alongside Vaishali and Rupali.", 3],
  ["pune-shreyas", "veg-thali", "Maharashtrian veg thali", "Deccan's go-to Maharashtrian thali house.", 4],
  ["pune-durvankur", "veg-thali", "Unlimited veg thali", "Sadashiv Peth dining hall serving unlimited vegetarian thalis.", 4],
  ["pune-nisarga", "seafood", "Malvani seafood", "Malvani seafood restaurant frequently recommended for fish thalis.", 4],
  ["pune-nisarga", "fish-thali", "Malvani fish thali", "Malvani-style fish thali in Pune.", 4],
  ["mumbai-ashok-vada-pav", "vada-pav", "Vada pav & chura pav", "Widely credited as one of Mumbai's definitive vada pavs, near Kirti College.", 5],
  ["mumbai-sardar-pav-bhaji", "pav-bhaji", "Butter pav bhaji", "Mumbai's famous butter-loaded pav bhaji in Tardeo.", 5],
  ["mumbai-elco", "pani-puri", "Pani puri", "Bandra's long-running chaat counter.", 4],
  ["mumbai-bademiya", "tandoori-chicken", "Seekh kebab & chicken tikka", "Colaba's late-night kebab institution.", 4],
  ["mumbai-delhi-darbar", "biryani", "Mutton biryani", "Mughlai restaurant long associated with Mumbai biryani.", 3],
  ["mumbai-britannia", "biryani", "Berry pulao", "Parsi berry pulao at a heritage Irani café. Not biryani, but the debate is half the fun.", 4],
  ["mumbai-cafe-madras", "south-indian", "Dosa & filter coffee", "Matunga's classic South Indian café.", 5],
  ["mumbai-ram-ashraya", "south-indian", "Idli & dosa", "Early-morning Matunga breakfast staple.", 4],
  ["mumbai-thaker", "veg-thali", "Gujarati thali", "Kalbadevi's well-known Gujarati thali house.", 4],
  ["mumbai-trishna", "seafood", "Butter garlic crab", "Kala Ghoda seafood name known for its crab.", 5],
  ["mumbai-mahesh", "seafood", "Mangalorean seafood", "Fort's Mangalorean seafood classic.", 4],
  ["mumbai-gajalee", "seafood", "Malvani seafood", "Malvani seafood restaurant in Vile Parle.", 4],
  ["mumbai-gajalee", "fish-thali", "Malvani fish thali", "Malvani fish thali in Mumbai's western suburbs.", 3],
  ["mumbai-k-rustom", "gelato", "Ice-cream sandwich", "Churchgate's old ice-cream sandwich counter.", 4],
  ["diveagar-rane-bandhu", "fish-thali", "Konkani fish thali", "Requested FoOdLY destination pick for home-style coastal seafood in Diveagar. Menu, prices and hours pending verification.", 5],
  ["diveagar-rane-bandhu", "seafood", "Catch of the day", "Requested FoOdLY destination pick for fresh Konkan-coast seafood. Details pending verification.", 5],
];

const listings = picks.map(([restaurantId, dishId, signatureItem, why, strength]) => {
  const r = restaurants.find((x) => x.id === restaurantId);
  return {
    id: `${restaurantId}__${dishId}`,
    restaurantId,
    dishId,
    cityId: r.cityId,
    signatureItem,
    why,
    evidence: [
      {
        id: `${restaurantId}__${dishId}__editorial`,
        type: "editorial",
        title: "FoOdLY editorial seed",
        summary: "Added by the FoOdLY team as a well-known starting point. No external sources have been attached and verified yet.",
        sentiment: "positive",
        dishSpecific: true,
        local: true,
        editorialStrength: strength,
        capturedOn: TODAY,
        verified: false,
      },
    ],
    pinnedRank: null,
    updatedOn: TODAY,
  };
});

// Merge researched boards (research/<city>/<dish>.json). Research wins over the editorial seed.
import { readdirSync, readFileSync } from "node:fs";
const RESEARCH = path.join(process.cwd(), "research");
if (existsSync(RESEARCH)) {
  for (const c of readdirSync(RESEARCH)) {
    for (const f of readdirSync(path.join(RESEARCH, c)).filter((x) => x.endsWith(".json"))) {
      const r = JSON.parse(readFileSync(path.join(RESEARCH, c, f), "utf8"));
      for (const p of r.restaurants ?? []) {
        const i = restaurants.findIndex((x) => x.id === p.id);
        if (i === -1) restaurants.push(p);
        else restaurants[i] = { ...restaurants[i], ...p };
      }
      for (const l of r.listings ?? []) {
        const i = listings.findIndex((x) => x.id === l.id);
        if (i === -1) listings.push(l);
        else listings[i] = l;
      }
      console.log(`Merged research ${c}/${f}: ${r.listings?.length ?? 0} listings, ${r.leads?.length ?? 0} open leads`);
    }
  }
}

const out = (f, v) => writeFileSync(path.join(DIR, f), JSON.stringify(v, null, 2) + "\n");
out("cities.json", cities);
out("dishes.json", dishes);
out("restaurants.json", restaurants);
out("listings.json", listings);
if (!existsSync(path.join(DIR, "submissions.json"))) out("submissions.json", []);
console.log(`Seeded ${cities.length} cities, ${dishes.length} dishes, ${restaurants.length} places, ${listings.length} dish listings.`);
