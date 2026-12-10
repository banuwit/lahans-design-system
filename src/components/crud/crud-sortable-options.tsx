"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { GripVertical, Trash2Icon } from "lucide-react";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

type Item = {
  id: string;
  /** Standard options keep their label; custom ones are named by the user. */
  name: string;
  custom: boolean;
  checked: boolean;
};

/** Turns a typed name into the stored key, e.g. "Print label" → "print_label". */
function toKey(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const humanize = (key: string) =>
  key ? key[0]!.toUpperCase() + key.slice(1).replaceAll("_", " ") : "";

/**
 * Picked values first, in their saved order (values that are not standard
 * options become custom items), then the unpicked standard options.
 */
function initialItems(options: Option[], selected: string[]): Item[] {
  const standard = new Map(options.map((option) => [option.value, option]));
  const picked = selected.map<Item>((value) => ({
    id: value,
    name: standard.get(value)?.label ?? humanize(value),
    custom: !standard.has(value),
    checked: true,
  }));
  const rest = options
    .filter((option) => !selected.includes(option.value))
    .map<Item>((option) => ({
      id: option.value,
      name: option.label,
      custom: false,
      checked: false,
    }));
  return [...picked, ...rest];
}

function SortableRow({
  item,
  name,
  disabled,
  duplicate,
  onRename,
  onRemove,
  onChange,
}: {
  item: Item;
  name: string;
  disabled?: boolean;
  duplicate: boolean;
  onRename: (name: string) => void;
  onRemove: () => void;
  onChange?: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled });
  const key = item.custom ? toKey(item.name) : item.id;
  const label = item.name || "action";

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(0, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className={cn(
        "flex items-center gap-1.5 rounded-md border bg-background py-1.5 pr-2 pl-1.5 text-sm motion-reduce:transition-none",
        isDragging && "relative z-10 shadow-lg outline outline-primary",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        disabled={disabled}
        aria-label={`Ubah urutan ${label}`}
        title={`Ubah urutan ${label}`}
        className="touch-none cursor-grab rounded-sm p-0.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing disabled:cursor-not-allowed"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <Checkbox
        // A custom item with an empty or repeated name is left out of the form.
        name={key && !duplicate ? name : undefined}
        value={key}
        disabled={disabled}
        aria-label={label}
        defaultChecked={item.checked}
        onCheckedChange={onChange}
      />
      {item.custom ? (
        <>
          <Input
            value={item.name}
            disabled={disabled}
            aria-label="Nama aksi"
            aria-invalid={!key || duplicate}
            placeholder="Nama aksi"
            maxLength={30}
            className="h-7 min-w-0 flex-1"
            onChange={(event) => {
              onRename(event.target.value);
              onChange?.();
            }}
          />
          {duplicate && (
            <span role="alert" className="text-xs text-destructive">
              Sudah dipakai
            </span>
          )}
          <Button
            type="button"
            variant="destructive"
            size="icon-sm"
            disabled={disabled}
            aria-label={`Hapus ${label}`}
            title={`Hapus ${label}`}
            onClick={() => {
              onRemove();
              onChange?.();
            }}
          >
            <Trash2Icon />
          </Button>
        </>
      ) : (
        <span className="flex-1">{item.name}</span>
      )}
    </div>
  );
}

/**
 * Checkbox list whose order can be changed by dragging or with the keyboard
 * (Space to pick up, arrows to move). With `allowCustom`, actions that are not
 * in `options` can be added, renamed, and removed. The form submits the picked
 * keys in the order shown.
 */
export function CrudSortableOptions({
  id,
  labelledBy,
  name,
  options,
  selected,
  allowCustom,
  disabled,
  onChange,
}: {
  id: string;
  labelledBy: string;
  name: string;
  options: Option[];
  selected: string[];
  allowCustom?: boolean;
  disabled?: boolean;
  onChange?: () => void;
}) {
  const dndId = useId();
  const nextId = useRef(0);
  const [items, setItems] = useState(() => initialItems(options, selected));
  const [draft, setDraft] = useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const keyOf = (item: Item) => (item.custom ? toKey(item.name) : item.id);
  const keyCount = (key: string) =>
    items.filter((item) => keyOf(item) === key).length;
  const draftKey = toKey(draft);
  const draftTaken = !!draftKey && keyCount(draftKey) > 0;

  function addDraft() {
    if (!draftKey || draftTaken) return;
    nextId.current += 1;
    setItems((current) => [
      ...current,
      {
        id: `custom-${nextId.current}`,
        name: draft.trim(),
        custom: true,
        checked: true,
      },
    ]);
    setDraft("");
    onChange?.();
  }

  return (
    <div className="flex flex-col gap-2">
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id) return;
          setItems((current) => {
            const ids = current.map((item) => item.id);
            return arrayMove(
              current,
              ids.indexOf(String(active.id)),
              ids.indexOf(String(over.id)),
            );
          });
          onChange?.();
        }}
      >
        <SortableContext
          items={items.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <div
            id={id}
            role="group"
            aria-labelledby={labelledBy}
            className="flex flex-col gap-1.5"
          >
            {items.map((item) => (
              <SortableRow
                key={item.id}
                item={item}
                name={name}
                disabled={disabled}
                duplicate={item.custom && keyCount(keyOf(item)) > 1}
                onRename={(next) =>
                  setItems((current) =>
                    current.map((entry) =>
                      entry.id === item.id ? { ...entry, name: next } : entry,
                    ),
                  )
                }
                onRemove={() =>
                  setItems((current) =>
                    current.filter((entry) => entry.id !== item.id),
                  )
                }
                onChange={onChange}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {allowCustom && (
        <div className="flex items-center gap-2">
          <Input
            value={draft}
            disabled={disabled}
            aria-label="Nama aksi baru"
            aria-invalid={draftTaken}
            placeholder="Aksi baru, mis. Setujui"
            maxLength={30}
            className="h-8 flex-1"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              // Enter adds the action instead of submitting the form.
              event.preventDefault();
              addDraft();
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || !draftKey || draftTaken}
            onClick={addDraft}
          >
            Tambah
          </Button>
        </div>
      )}
    </div>
  );
}
