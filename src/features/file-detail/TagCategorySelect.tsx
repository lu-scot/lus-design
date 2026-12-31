export const TAG_CATEGORIES = [
  'general',
  'artist',
  'character',
  'copyright',
  'species',
  'meta',
  'lore',
  'invalid'
] as const;

export type TagCategory = (typeof TAG_CATEGORIES)[number];

/** The category a tag is added under, shared by the open file and the bulk tag prompt. */
export function TagCategorySelect({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      className="form-select form-select-sm bg-background text-foreground border-secondary"
      style={{ maxWidth: 160 }}
      aria-label="Tag category"
      name="manual-tag-category"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {TAG_CATEGORIES.map((category) => (
        <option key={category} value={category}>{category}</option>
      ))}
    </select>
  );
}
