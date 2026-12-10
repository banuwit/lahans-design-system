"use client";

import { useState, type ReactNode } from "react";
import { PlusIcon } from "lucide-react";

import {
  ComboboxRemoteStatus,
  isSearchReason,
  loadMoreOnScroll,
} from "@/components/filter/combobox-remote";
import type { ComboboxRemote } from "@/components/filter/types";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

import type { FormSelectOption } from "./form-select";

export interface FormComboboxProps {
  options: FormSelectOption[];
  /** Controlled value; `""` means nothing picked. */
  value?: string;
  /** Uncontrolled initial value; `""` means nothing picked. */
  defaultValue?: string;
  /** Fires with the picked value, or `""` when cleared. */
  onValueChange?: (value: string) => void;
  /** Button text when nothing is picked. Default: "Select…". */
  placeholder?: string;
  /** Text before the picked label in the button, e.g. "Project" reads "Project: Alpha". */
  labelPrefix?: string;
  /** Replaces the label inside the button once an option is picked, e.g. a badge or avatar. */
  triggerContent?: ReactNode;
  /** Search box text inside the popup. Default: "Search…". */
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** Keeps the picked option's `description` (e.g. an ID number) under its label in the button. */
  showDescription?: boolean;
  /**
   * Shows a "Create" button in place of "no results" for the text searched.
   * The caller creates the option, e.g. in a modal, and picks it afterwards.
   */
  onCreate?: (query: string) => void;
  /** Label of the create button. Default: `Create “<query>”`. */
  createLabel?: (query: string) => string;
  /**
   * Options paged in from a server: search asks the server (nothing is filtered here) and
   * scrolling to the end loads more. `options` holds what is loaded so far; see `useRemoteOptions`.
   */
  remote?: ComboboxRemote;
  /** Opens the popup on mount, e.g. when the picker is the editor of a table cell. */
  defaultOpen?: boolean;
  /** Text the search box starts with. */
  defaultQuery?: string;
  /** Fires when the popup opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Adds a Clear button to the popup, for optional values. */
  clearable?: boolean;
  /**
   * A row under the list, e.g. a button that opens an editor of the options. The popup closes
   * when it is clicked.
   */
  footer?: ReactNode;
  /** Submitted with the surrounding `<form>`; nothing picked submits `""`. */
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
}

const itemToStringLabel = (option: FormSelectOption) => option.label;
const isItemEqualToValue = (a: FormSelectOption, b: FormSelectOption) =>
  a.value === b.value;
const filterOption = (option: FormSelectOption, query: string) => {
  const text = query.trim().toLowerCase();
  return [option.label, option.value, option.description ?? ""].some((term) =>
    term.toLowerCase().includes(text),
  );
};

/**
 * Form-field picker with the look of the popup `ComboboxFilter` (the "City"
 * filter on /filter/base): an outline button that opens a searchable list.
 * Keeps the `""` = "nothing picked" convention of `FormSelect`, so values
 * round-trip through `FormData` and controlled state alike.
 */
export function FormCombobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  labelPrefix,
  triggerContent,
  searchPlaceholder = "Search…",
  emptyMessage = "No results found.",
  showDescription = false,
  clearable = false,
  footer,
  defaultOpen = false,
  defaultQuery = "",
  onOpenChange,
  remote,
  onCreate,
  createLabel = (query) => `Create “${query}”`,
  name,
  id,
  disabled,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
}: FormComboboxProps) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState(defaultQuery);
  // The last pick stays shown even when a new search no longer lists it.
  const [picked, setPicked] = useState<FormSelectOption | null>(null);
  const current = value ?? inner;
  const selected =
    options.find((option) => option.value === current) ??
    (picked?.value === current ? picked : null);

  const stacked = showDescription && !!selected?.description && !selected.tone;

  function pick(next: string) {
    setInner(next);
    onValueChange?.(next);
  }

  return (
    <>
      {name && <input type="hidden" name={name} value={current} />}
      <Combobox
        autoHighlight
        open={open}
        defaultInputValue={defaultQuery}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange?.(next);
          if (!next) {
            setQuery("");
            remote?.onSearchChange("");
          } else if (remote && options.length === 0 && remote.hasMore) {
            remote.onLoadMore();
          }
        }}
        onInputValueChange={(next, details) => {
          setQuery(next);
          if (remote && isSearchReason(details.reason))
            remote.onSearchChange(next);
        }}
        items={options}
        value={selected}
        disabled={disabled}
        onValueChange={(next) => {
          setPicked(next);
          pick(next?.value ?? "");
        }}
        itemToStringLabel={itemToStringLabel}
        isItemEqualToValue={isItemEqualToValue}
        filter={remote ? null : filterOption}
      >
        <ComboboxTrigger
          disabled={disabled}
          render={
            <Button
              id={id}
              variant="outline"
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              aria-label={ariaLabel}
              className={cn(
                "w-full justify-between font-normal",
                !selected && "text-muted-foreground",
                stacked && "h-auto min-h-8 py-1.5",
                className,
              )}
            />
          }
        >
          {selected && triggerContent ? (
            triggerContent
          ) : selected?.tone ? (
            <StatusBadge tone={selected.tone}>{selected.label}</StatusBadge>
          ) : stacked ? (
            <span className="flex min-w-0 flex-col items-start gap-0.5 text-left">
              <span className="max-w-full truncate">{selected?.label}</span>
              <span className="max-w-full truncate text-xs text-muted-foreground">
                {selected?.description}
              </span>
            </span>
          ) : (
            <span className="truncate">
              {selected
                ? `${labelPrefix ? `${labelPrefix}: ` : ""}${selected.label}`
                : placeholder}
            </span>
          )}
        </ComboboxTrigger>
        <ComboboxContent className="min-w-56">
          <ComboboxInput
            showTrigger={false}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
          <ComboboxEmpty>
            {remote?.loading || remote?.error ? null : onCreate &&
              query.trim() ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  const text = query.trim();
                  setOpen(false);
                  onCreate(text);
                }}
              >
                <PlusIcon data-icon="inline-start" />
                {createLabel(query.trim())}
              </Button>
            ) : (
              emptyMessage
            )}
          </ComboboxEmpty>
          <ComboboxList {...loadMoreOnScroll(remote)}>
            {(option: FormSelectOption) => (
              <ComboboxItem
                key={option.value}
                value={option}
                disabled={option.disabled}
              >
                {option.tone ? (
                  <StatusBadge tone={option.tone}>{option.label}</StatusBadge>
                ) : (
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{option.label}</span>
                    {option.description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    )}
                  </span>
                )}
              </ComboboxItem>
            )}
          </ComboboxList>
          {remote && <ComboboxRemoteStatus remote={remote} />}
          {footer && (
            // Whatever the footer opens (a dialog) must not sit under an open popup.
            <div className="border-t p-1" onClick={() => setOpen(false)}>
              {footer}
            </div>
          )}
          {clearable && !!selected && (
            <div className="border-t p-1">
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => {
                  setPicked(null);
                  pick("");
                }}
              >
                Clear
              </Button>
            </div>
          )}
        </ComboboxContent>
      </Combobox>
    </>
  );
}
