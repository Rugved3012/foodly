// Hand-written guides for FoOdLY destinations.
// Every tip points at the review it comes from. Tips are unverified until a human checks the source;
// the page says so. Do not add tips without a source.

export interface PlateVerdict {
  id: string;
  glyph: string;
  name: string;
  /** Short verdict shown on the button. */
  verdict: string;
  mood: "loved" | "split" | "careful";
  /** What reviewers said, paraphrased from the source. */
  said: string[];
  source: { label: string; url: string };
}

export interface FieldNote {
  icon: string;
  title: string;
  body: string;
  source?: { label: string; url: string };
  /** FoOdLY's own suggestion rather than something a source said. */
  editorial?: boolean;
}

export interface DestinationGuide {
  cityId: string;
  kicker: string;
  headline: string;
  subhead: string;
  featuredId: string;
  plates: PlateVerdict[];
  notes: FieldNote[];
  day: { time: string; what: string }[];
}

const WANDERLOG = { label: "Wanderlog reviews", url: "https://wanderlog.com/place/details/2686417/rane-bandhu-khanawal" };
const TRIPADVISOR = {
  label: "Tripadvisor reviews",
  url: "https://www.tripadvisor.in/Restaurant_Review-g2287416-d7707783-Reviews-Rane_Bandhu_Kanawal-Diveagar_Maharashtra.html",
};

export const DESTINATION_GUIDES: Record<string, DestinationGuide> = {
  diveagar: {
    cityId: "diveagar",
    kicker: "One beach · one khanawal · one board",
    headline: "Sand in your toes, surmai on your plate.",
    subhead:
      "Diveagar is a quiet beach village on the Raigad coast. Our board here has exactly one name on it, on purpose: Rane Bandhu Khanawal, the Konkani seafood house everyone ends up at.",
    featuredId: "diveagar-rane-bandhu",
    plates: [
      {
        id: "surmai-fry",
        glyph: "🐟",
        name: "Surmai fry",
        verdict: "Order it",
        mood: "loved",
        said: ["Reviewers call the surmai fry really good and tasty.", "The fish is described as fresh."],
        source: WANDERLOG,
      },
      {
        id: "prawn-fry",
        glyph: "🦐",
        name: "Prawn fry",
        verdict: "Order it",
        mood: "loved",
        said: ["Named in the same breath as the surmai fry: really good and tasty.", "Fried plates get better marks than the thalis."],
        source: WANDERLOG,
      },
      {
        id: "thali",
        glyph: "🍛",
        name: "Fish thali",
        verdict: "Split decision",
        mood: "split",
        said: [
          "The thali is the popular order, with surmai and prawn the favourites.",
          "But one reviewer found the gravy bland and the sol kadhi too salty; another's crab thali lacked flavour.",
        ],
        source: WANDERLOG,
      },
      {
        id: "pomfret",
        glyph: "🎣",
        name: "Pomfret",
        verdict: "Ask what's fresh",
        mood: "careful",
        said: ["One visitor reported a pomfret that wasn't fresh and dishes short on salt.", "Ask what came in today before you order."],
        source: TRIPADVISOR,
      },
    ],
    notes: [
      {
        icon: "💵",
        title: "Bring cash",
        body: "A reviewer says most debit and credit cards didn't work and there's no ATM nearby.",
        source: TRIPADVISOR,
      },
      {
        icon: "🕖",
        title: "Dinner at 7",
        body: "One reviewer's trick for skipping the queue: arrive around 7pm.",
        source: TRIPADVISOR,
      },
      {
        icon: "⏳",
        title: "Weekends get busy",
        body: "A weekend visitor waited about an hour for a seat.",
        source: TRIPADVISOR,
      },
      {
        icon: "👨‍👩‍👧‍👦",
        title: "Good for big groups",
        body: "Seating works for large groups and the staff are called friendly and quick.",
        source: WANDERLOG,
      },
      {
        icon: "🕛",
        title: "Hours",
        body: "Listed as 12:00 to 22:00. Not confirmed with the khanawal, so call ahead off-season.",
        source: { label: "Listing sites", url: "https://wanderboat.ai/restaurants/india/maharashtra/rane-bandhu-khanawal/K-v_0zCaRmO5Q83R1bytcw" },
      },
      {
        icon: "🎲",
        title: "It's a khanawal, not a chain",
        body: "Reviews swing from 'excellent Konkani seafood' to a bland gravy. Your plate depends on the day's catch.",
        editorial: true,
      },
    ],
    day: [
      { time: "Morning", what: "Beach first. Diveagar is about the sea and the slow pace." },
      { time: "12:00", what: "Doors open (as listed). Beat the lunch crowd: surmai fry + prawn fry." },
      { time: "Afternoon", what: "Nap. Non-negotiable after a Konkan lunch." },
      { time: "Sunset", what: "Back on the sand." },
      { time: "~7pm", what: "Dinner before the rush. Try the thali and decide for yourself." },
    ],
  },
};
