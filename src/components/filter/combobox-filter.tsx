"use client";

import { useState } from "react";

import { Plus } from "lucide-react";

import { genderTone } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

import { FilterClearable } from "./filter-clear-button";
import type { SelectOption } from "./types";
import {
  FILTER_CLEAR_ICON,
  FILTER_COUNT_BADGE,
  FILTER_TRIGGER_ACTIVE,
  FILTER_TRIGGER_CLEARABLE,
  FILTER_TRIGGER_EMPTY,
} from "./trigger-styles";

interface ComboboxFilterBaseProps {
  options: SelectOption[];
  /**
   * Where the search box sits. `"input"` (default): the trigger is the search
   * box itself. `"popup"`: the trigger is a button and the search box opens
   * inside the popup, so the toolbar stays compact.
   */
  trigger?: "input" | "popup";
  /** Input text (input trigger) or button text (popup trigger) when empty. */
  placeholder?: string;
  /** Search box text inside the popup trigger. Default: "Search...". */
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
  /** Opens the list on mount, e.g. when the filter is the editor of a table cell (input trigger). */
  defaultOpen?: boolean;
  /** Fires when the list opens or closes (input trigger). */
  onOpenChange?: (open: boolean) => void;
  /** Focuses the search box on mount (input trigger). */
  autoFocus?: boolean;
  /** Text the search box starts with instead of the picked label (single, input trigger). */
  defaultQuery?: string;
  /**
   * Shows a "Create" button in place of "no results" for the text searched (input trigger,
   * single or multiple). The caller creates the option, e.g. in a modal, and picks it afterwards.
   */
  onCreate?: (query: string) => void;
  /** Label of the create button. Default: `Create “<query>”`. */
  createLabel?: (query: string) => string;
  /** Row under the list (input trigger), e.g. a button that opens an editor. */
  footer?: React.ReactNode;
}

interface ComboboxFilterSingleProps extends ComboboxFilterBaseProps {
  multiple?: false;
  value: string | null;
  /** Fires immediately with the picked value, or `null` once cleared. */
  onValueChange: (value: string | null) => void;
}

interface ComboboxFilterMultipleProps extends ComboboxFilterBaseProps {
  multiple: true;
  value: string[];
  /** Fires on every pick or chip removal. */
  onValueChange: (value: string[]) => void;
}

export type ComboboxFilterProps =
  ComboboxFilterSingleProps | ComboboxFilterMultipleProps;

const itemToStringLabel = (option: SelectOption) => option.label;

const isItemEqualToValue = (option: SelectOption, current: SelectOption) =>
  option.value === current.value;

/** Matches label, value, description, and `keywords`. */
function filterOption(option: SelectOption, query: string) {
  const text = query.trim().toLowerCase();
  return [
    option.label,
    option.value,
    option.description ?? "",
    ...(option.keywords ?? []),
  ].some((term) => term.toLowerCase().includes(text));
}

function OptionList({
  emptyMessage,
  create,
}: {
  emptyMessage: string;
  /** Replaces the empty message, e.g. with a "Create" button. */
  create?: React.ReactNode;
}) {
  return (
    <>
      <ComboboxEmpty>{create ?? emptyMessage}</ComboboxEmpty>
      <ComboboxList>
        {(option: SelectOption) => (
          <ComboboxItem
            key={option.value}
            value={option}
            disabled={option.disabled}
          >
            {option.tone ? (
              // A status-like option reads the same as its badge in the table.
              <StatusBadge tone={option.tone}>{option.label}</StatusBadge>
            ) : (
              <>
                {option.color && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      option.color,
                    )}
                  />
                )}
                {option.avatar && (
                  <Avatar className="size-9 shrink-0">
                    {option.avatar.src && (
                      <AvatarImage src={option.avatar.src} alt="" />
                    )}
                    <AvatarFallback
                      className={cn(
                        "text-sm font-medium",
                        option.avatar.gender &&
                          genderTone[option.avatar.gender],
                      )}
                    >
                      {option.avatar.fallback}
                    </AvatarFallback>
                  </Avatar>
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description && (
                    <span className="truncate text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  )}
                </span>
              </>
            )}
          </ComboboxItem>
        )}
      </ComboboxList>
    </>
  );
}

function PopupTrigger({
  label,
  name,
  count,
  onClear,
  disabled,
  className,
}: {
  label: string;
  /** Filter name; a `combobox` role takes no name from its content, so it is set explicitly. */
  name: string;
  count?: number;
  /**
   * Single pick only: once a value is picked, a clear icon replaces the chevron so one click
   * removes the filter, as in SelectFilter. Multi-pick filters clear from inside the popup.
   */
  onClear?: () => void;
  disabled: boolean;
  className?: string;
}) {
  const empty = label === name && !count;
  const clearable = !empty && !count && !!onClear;

  const trigger = (
    <ComboboxTrigger
      disabled={disabled}
      aria-label={
        count
          ? `${name}, ${count} selected`
          : label === name
            ? name
            : `${name}: ${label}`
      }
      render={
        <Button
          variant="outline"
          className={cn(
            "min-w-32 justify-between font-normal",
            // Same states as SelectFilter: muted name while empty, primary tint once picked.
            empty ? FILTER_TRIGGER_EMPTY : FILTER_TRIGGER_ACTIVE,
            clearable && FILTER_TRIGGER_CLEARABLE,
            className,
          )}
        />
      }
    >
      {/* "Name: Value" once a single value is picked. */}
      <span className="truncate">{empty || count ? label : `${name}: ${label}`}</span>
      {!!count && <span className={FILTER_COUNT_BADGE}>{count}</span>}
    </ComboboxTrigger>
  );

  if (!clearable) return trigger;

  return (
    <FilterClearable name={name} onClear={onClear} disabled={disabled}>
      {trigger}
    </FilterClearable>
  );
}

function PopupContent({
  searchPlaceholder,
  emptyMessage,
  canClear,
  onClear,
}: {
  searchPlaceholder: string;
  emptyMessage: string;
  /** Multi-pick only: a single pick clears from the × on the trigger instead. */
  canClear?: boolean;
  onClear?: () => void;
}) {
  return (
    <ComboboxContent className="min-w-56">
      <ComboboxInput
        showTrigger={false}
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
      />
      <OptionList emptyMessage={emptyMessage} />
      {canClear && onClear && (
        <div className="border-t p-1">
          {/* Destructive tint, like FacetedFilter's Reset. */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full bg-destructive/5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onClear}
          >
            Clear
          </Button>
        </div>
      )}
    </ComboboxContent>
  );
}

/**
 * A searchable filter on shadcn `Combobox`, suited to long option lists such
 * as people or locations. Picks apply immediately (no Apply step).
 *
 * - `multiple` switches to multi-pick: with the input trigger the picks show
 *   as removable chips in the box; with the popup trigger as a count badge.
 * - `trigger="popup"` opens the search box from a button instead.
 */
export function ComboboxFilter(props: ComboboxFilterProps) {
  const {
    options,
    trigger = "input",
    placeholder = "Search...",
    searchPlaceholder = "Search...",
    emptyMessage = "No results found.",
    className,
    disabled = false,
    defaultOpen,
    onOpenChange,
    autoFocus,
    defaultQuery,
    onCreate,
    createLabel = (query) => `Create “${query}”`,
    footer,
  } = props;
  const anchor = useComboboxAnchor();
  const [query, setQuery] = useState(defaultQuery ?? "");
  const createButton =
    onCreate && query.trim() ? (
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start"
        onClick={() => {
          const text = query.trim();
          setQuery("");
          onCreate(text);
        }}
      >
        <Plus data-icon="inline-start" />
        {createLabel(query.trim())}
      </Button>
    ) : undefined;

  if (props.multiple) {
    const { value, onValueChange } = props;
    const selected = options.filter((option) => value.includes(option.value));

    return (
      <Combobox
        multiple
        autoHighlight
        items={options}
        value={selected}
        disabled={disabled}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        // Controlled, so the search text is cleared after creating an option.
        inputValue={query}
        onInputValueChange={(next) => setQuery(next)}
        onValueChange={(next) => onValueChange(next.map((item) => item.value))}
        itemToStringLabel={itemToStringLabel}
        isItemEqualToValue={isItemEqualToValue}
        filter={filterOption}
      >
        {trigger === "popup" ? (
          <>
            <PopupTrigger
              label={placeholder}
              name={placeholder}
              count={selected.length}
              disabled={disabled}
              className={className}
            />
            <PopupContent
              searchPlaceholder={searchPlaceholder}
              emptyMessage={emptyMessage}
              canClear={selected.length > 0}
              onClear={() => onValueChange([])}
            />
          </>
        ) : (
          <>
            <ComboboxChips
              ref={anchor}
              className={cn("w-auto max-w-80 min-w-56", className)}
            >
              <ComboboxValue>
                {selected.map((option) => (
                  <ComboboxChip
                    key={option.value}
                    className={cn(
                      // Secondary badge by default; `chipClassName` recolors one option.
                      "bg-secondary text-secondary-foreground",
                      option.chipClassName && "border",
                      option.chipClassName,
                    )}
                    // Same × as the other filters: muted at rest, destructive on hover.
                    removeClassName={cn(FILTER_CLEAR_ICON, "opacity-100")}
                  >
                    {option.label}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={selected.length ? undefined : placeholder}
                  aria-label={placeholder}
                  autoFocus={autoFocus}
                  disabled={disabled}
                />
              </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <OptionList emptyMessage={emptyMessage} create={createButton} />
              {footer && <div className="border-t p-1">{footer}</div>}
            </ComboboxContent>
          </>
        )}
      </Combobox>
    );
  }

  const { value, onValueChange } = props;
  const selected = options.find((option) => option.value === value) ?? null;

  return (
    <Combobox
      items={options}
      value={selected}
      disabled={disabled}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      defaultInputValue={defaultQuery}
      onInputValueChange={(next) => setQuery(next)}
      onValueChange={(next) => onValueChange(next?.value ?? null)}
      itemToStringLabel={itemToStringLabel}
      isItemEqualToValue={isItemEqualToValue}
      filter={filterOption}
    >
      {trigger === "popup" ? (
        <>
          <PopupTrigger
            label={selected?.label ?? placeholder}
            name={placeholder}
            onClear={() => onValueChange(null)}
            disabled={disabled}
            className={className}
          />
          <PopupContent
            searchPlaceholder={searchPlaceholder}
            emptyMessage={emptyMessage}
          />
        </>
      ) : (
        <>
          <ComboboxInput
            placeholder={placeholder}
            aria-label={placeholder}
            autoFocus={autoFocus}
            // Opened to be searched (a table cell): the picked label is selected, so typing replaces it.
            onFocus={
              autoFocus
                ? (event) => {
                    if (!defaultQuery) event.currentTarget.select();
                  }
                : undefined
            }
            showClear={!!selected}
            clearClassName={FILTER_CLEAR_ICON}
            disabled={disabled}
            className={cn("w-56", className)}
          />
          <ComboboxContent>
            <OptionList emptyMessage={emptyMessage} create={createButton} />
            {footer && <div className="border-t p-1">{footer}</div>}
          </ComboboxContent>
        </>
      )}
    </Combobox>
  );
}
