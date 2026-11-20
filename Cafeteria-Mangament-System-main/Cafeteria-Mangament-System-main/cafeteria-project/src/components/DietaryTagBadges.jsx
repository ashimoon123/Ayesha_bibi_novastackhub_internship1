import { getDietaryTag } from '../utils/dietaryTags';

export default function DietaryTagBadges({ tags, size = 'sm' }) {
  if (!tags || !Array.isArray(tags) || tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {tags.map((tagId) => {
        const tag = getDietaryTag(tagId);
        return (
          <span
            key={tag.id}
            className={`inline-flex items-center gap-1 font-semibold rounded-md border tracking-tight ${tag.badgeColor} ${
              size === 'xs'
                ? 'px-1.5 py-0.5 text-[10px]'
                : 'px-2 py-0.5 text-xs'
            }`}
            title={tag.label}
          >
            <span>{tag.icon}</span>
            <span>{tag.label}</span>
          </span>
        );
      })}
    </div>
  );
}
