import type { ComponentProps } from "react";
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  RepeatIcon,
} from "lucide-react";

const icons = {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  RepeatIcon,
};

/**
 * Resolves the ReUI registry icon placeholder to this project's lucide icon set.
 * The other icon-library props are accepted so vendored ReUI sources stay unmodified.
 */
export type IconPlaceholderProps = ComponentProps<"svg"> & {
  lucide: keyof typeof icons;
  tabler?: string;
  hugeicons?: string;
  phosphor?: string;
  remixicon?: string;
};

export function IconPlaceholder({
  lucide,
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  ...props
}: IconPlaceholderProps) {
  const Icon = icons[lucide];

  return <Icon {...props} />;
}
