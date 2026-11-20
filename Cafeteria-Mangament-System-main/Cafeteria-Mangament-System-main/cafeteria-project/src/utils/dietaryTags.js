export const DIETARY_TAGS = [
  { id: 'vegetarian', label: 'Vegetarian', icon: '🥬', badgeColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { id: 'spicy', label: 'Spicy', icon: '🌶️', badgeColor: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  { id: 'nuts', label: 'Contains Nuts', icon: '🥜', badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { id: 'dairy', label: 'Contains Dairy', icon: '🥛', badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { id: 'gluten', label: 'Contains Gluten', icon: '🌾', badgeColor: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
];

export function getDietaryTag(id) {
  return DIETARY_TAGS.find((t) => t.id === id) || {
    id,
    label: id,
    icon: '🏷️',
    badgeColor: 'bg-[#28283a] text-[#e1bfb5] border-[#594139]/30',
  };
}
