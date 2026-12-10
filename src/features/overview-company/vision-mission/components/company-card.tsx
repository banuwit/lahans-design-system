import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

/** Clickable company tile: logo on a white stage with the name below. */
export function CompanyCard({
  href,
  name,
  logo,
}: {
  href: string;
  name: string;
  logo: string;
}) {
  return (
    <Link
      href={href}
      className="group/company block h-full rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-0 py-0 transition-shadow group-hover/company:shadow-md">
        <div className="flex aspect-video items-center justify-center bg-white p-6">
          <Image
            src={logo}
            alt=""
            width={160}
            height={160}
            className="size-24 object-contain transition-transform duration-300 group-hover/company:scale-110 motion-reduce:transition-none"
          />
        </div>
        <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate font-heading text-base font-semibold">
              {name}
            </h3>
            <p className="text-xs text-muted-foreground">
              Click to view details
            </p>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] group-hover/company:translate-x-0.5 group-hover/company:bg-secondary group-hover/company:text-secondary-foreground group-focus-visible/company:bg-secondary group-focus-visible/company:text-secondary-foreground motion-reduce:transition-none">
            <ArrowRightIcon aria-hidden className="size-4" />
          </span>
        </div>
      </Card>
    </Link>
  );
}
