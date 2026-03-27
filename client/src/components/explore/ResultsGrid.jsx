import { motion as Motion, useReducedMotion } from "framer-motion";
import ExperienceCard from "../home/ExperienceCard";

/**
 * @param {{
 *   places: import('../../data/explorePlaces').ExplorePlace[],
 *   onSavedChange: () => void,
 *   highlightedId?: string | null,
 *   onCardHover?: (id: string | null) => void,
 * }} props
 */
export default function ResultsGrid({
  places,
  onSavedChange,
  highlightedId,
  onCardHover,
}) {
  const reduced = useReducedMotion();

  return (
    <Motion.ul
      layout
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
    >
      {places.map((item, i) => (
        <Motion.li
          key={item.id}
          id={`card-${item.id}`}
          layout
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={reduced ? false : { opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: Math.min(i * 0.03, 0.45) }}
          className="w-full"
          onMouseEnter={() => onCardHover?.(String(item.id))}
          onMouseLeave={() => onCardHover?.(null)}
        >
          <ExperienceCard
            item={item}
            onSavedChange={onSavedChange}
            highlighted={String(highlightedId) === String(item.id)}
            fluid
          />
        </Motion.li>
      ))}
    </Motion.ul>
  );
}
