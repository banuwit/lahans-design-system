import { CircleCheckIcon, CircleMinusIcon, MapPinIcon } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { Customer, CustomerChange } from "../types/customer";

const mapsUrl = (customer: Customer) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${customer.name}, ${customer.city}, ${customer.region}`,
  )}`;

/** Aksi tambahan di dropdown baris Customer: ubah status dan buka lokasi di Google Maps. */
export function CustomerRowMenuItems({
  customer,
  commit,
}: {
  customer: Customer;
  commit: (change: CustomerChange) => boolean;
}) {
  const active = customer.status === "active";
  return (
    <>
      <DropdownMenuItem
        onClick={() =>
          commit({
            type: "save",
            isNew: false,
            expectedUpdatedAt: customer.updatedAt,
            record: {
              ...customer,
              status: active ? "inactive" : "active",
              updatedAt: new Date().toISOString(),
            },
          })
        }
      >
        {active ? <CircleMinusIcon /> : <CircleCheckIcon />}
        {active ? "Set inactive" : "Set active"}
      </DropdownMenuItem>
      <DropdownMenuItem
        render={<a href={mapsUrl(customer)} target="_blank" rel="noopener noreferrer" />}
      >
        <MapPinIcon />
        View maps
      </DropdownMenuItem>
    </>
  );
}
