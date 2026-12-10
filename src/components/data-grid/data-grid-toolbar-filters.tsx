"use client"

import { ListFilterIcon } from "lucide-react"

import { ComboboxFilter } from "@/components/filter/combobox-filter"
import { SelectFilter } from "@/components/filter/select-filter"
import { Button } from "@/components/ui/button"

import type { ToolbarConfig } from "./types"

/** Keys of the dropdown and combobox filters in a toolbar config. */
function filterKeys(config: Pick<ToolbarConfig, "dropdowns" | "comboboxes"> | undefined) {
  return [...(config?.dropdowns ?? []), ...(config?.comboboxes ?? [])].map(
    (filter) => filter.key,
  )
}

/** Keys of the filters in the section below the toolbar (`toolbar.more`). */
export function getMoreFilterKeys(toolbar: ToolbarConfig | undefined) {
  return filterKeys(toolbar?.more)
}

/**
 * Most filters of `toolbar.more` that sit right of the search input. With more than this, they
 * move behind the filter button (`DataGridMoreFiltersToggle`) in a row of their own.
 */
export const MORE_FILTERS_INLINE_MAX = 3

/** Whether `toolbar.more` is short enough to show beside the search input, without a button. */
export function hasInlineMoreFilters(toolbar: ToolbarConfig | undefined) {
  const count = getMoreFilterKeys(toolbar).length
  return count > 0 && count <= MORE_FILTERS_INLINE_MAX
}

/** Whether `toolbar.more` is long enough to need the filter button and its own row. */
export function hasCollapsibleMoreFilters(toolbar: ToolbarConfig | undefined) {
  return getMoreFilterKeys(toolbar).length > MORE_FILTERS_INLINE_MAX
}

/** Keys of all the dropdown and combobox filters in a toolbar, including `more`. */
export function getToolbarFilterKeys(toolbar: ToolbarConfig | undefined) {
  return [...filterKeys(toolbar), ...getMoreFilterKeys(toolbar)]
}

/**
 * Icon button that shows and hides the filters of `toolbar.more`. While they
 * are hidden, the number of applied ones stays visible on the button.
 */
export function DataGridMoreFiltersToggle({
  open,
  onToggle,
  activeCount,
  controlsId,
}: {
  open: boolean
  onToggle: () => void
  activeCount: number
  controlsId: string
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      // Saat terbuka border tetap ada; hanya background yang berganti ke secondary.
      className="relative aria-expanded:bg-secondary aria-expanded:text-secondary-foreground aria-expanded:hover:bg-secondary dark:aria-expanded:bg-secondary dark:aria-expanded:hover:bg-secondary"
      aria-label={open ? "Hide filters" : "Show filters"}
      aria-expanded={open}
      aria-controls={controlsId}
      onClick={onToggle}
    >
      <ListFilterIcon />
      {!open && activeCount > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[0.625rem] leading-none font-medium text-white"
        >
          {activeCount}
        </span>
      ) : null}
    </Button>
  )
}

interface DataGridToolbarFiltersProps {
  toolbar: ToolbarConfig | undefined
  /** Applied values for a filter key; single-pick filters read the first. */
  getValues: (key: string) => string[]
  onChange: (key: string, values: string[]) => void
}

/**
 * Renders the dropdown and combobox filters of a toolbar config.
 * Shared by `DataGridClient` and `DataGridServer`, which only differ in where
 * the applied values live (column filters vs. the URL).
 */
export function DataGridToolbarFilters({
  toolbar,
  getValues,
  onChange,
}: DataGridToolbarFiltersProps) {
  return (
    <>
      {toolbar?.dropdowns?.map((dropdown) => (
        <SelectFilter
          key={dropdown.key}
          options={dropdown.options}
          placeholder={dropdown.placeholder}
          value={getValues(dropdown.key)[0] ?? null}
          onValueChange={(value) =>
            onChange(dropdown.key, value ? [value] : [])
          }
        />
      ))}
      {toolbar?.comboboxes?.map(({ key, multiple, ...combobox }) =>
        multiple ? (
          <ComboboxFilter
            key={key}
            {...combobox}
            multiple
            value={getValues(key)}
            onValueChange={(values) => onChange(key, values)}
          />
        ) : (
          <ComboboxFilter
            key={key}
            {...combobox}
            value={getValues(key)[0] ?? null}
            onValueChange={(value) => onChange(key, value ? [value] : [])}
          />
        ),
      )}
    </>
  )
}
