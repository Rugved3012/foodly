import Link from "next/link";

const CITIES = [
  { id: "pune", name: "Pune" },
  { id: "mumbai", name: "Mumbai" },
  { id: "diveagar", name: "Diveagar" },
];

export function CityTabs({ base, active }: { base: string; active: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="City">
      {CITIES.map((c) => (
        <Link key={c.id} role="tab" aria-selected={c.id === active} href={`${base}?city=${c.id}`} className={`btn !py-1.5 !text-sm ${c.id === active ? "btn-mustard" : ""}`}>
          📍 {c.name}
        </Link>
      ))}
    </div>
  );
}
