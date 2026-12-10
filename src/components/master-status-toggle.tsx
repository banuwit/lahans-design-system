"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const ALL = "all";

/** Toggle group status di toolbar (mis. tab Brand/Category/Type): All Status / Active / Inactive. */
export function MasterStatusToggle({
  label,
  options,
  value,
  onValueChange,
}: {
  /** `aria-label` grup, mis. "Brand status". */
  label: string;
  options: readonly { value: string; label: string }[];
  value: string | null;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      spacing={0}
      value={[value ?? ALL]}
      onValueChange={(values) => {
        // Klik ulang item yang aktif mengosongkan pilihan; abaikan agar selalu ada satu.
        const next = values[0];
        if (next === undefined) return;
        onValueChange(next === ALL ? null : String(next));
      }}
    >
      {[{ value: ALL, label: "All Status" }, ...options].map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
