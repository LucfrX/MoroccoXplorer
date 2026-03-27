import { BedDouble, Compass, Search, Sparkles, Utensils } from "lucide-react";

/** Search / pill presets shared by home hero and search logic. */
export const CATEGORY_PILLS = [
  { label: "Search All", icon: Search, value: "" },
  { label: "Riads", icon: BedDouble, value: "riads" },
  { label: "Things to Do", icon: Sparkles, value: "things to do" },
  { label: "Restaurants", icon: Utensils, value: "restaurants" },
  { label: "Culture Tours", icon: Compass, value: "culture tours" },
];
