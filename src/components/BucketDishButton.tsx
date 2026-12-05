"use client";

import { motion } from "framer-motion";
import { foodly, useFoodly } from "@/lib/store";

export function BucketDishButton({ dishId, cityId }: { dishId: string; cityId: string }) {
  const me = useFoodly();
  const on = me.bucket.some((b) => b.kind === "dish" && b.id === dishId && b.cityId === cityId);
  return (
    <motion.button
      whileTap={{ scale: 1.15, rotate: -4 }}
      type="button"
      aria-pressed={on}
      onClick={() => foodly.toggleBucket("dish", dishId, cityId)}
      className={`btn shrink-0 ${on ? "btn-mustard" : ""}`}
    >
      {on ? "🪣 On my food bucket list" : "🪣 Add dish to bucket list"}
    </motion.button>
  );
}
