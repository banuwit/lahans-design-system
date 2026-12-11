"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import { useOrgStructure } from "../hooks/use-org-structure";
import type { OrgStructure } from "../types/organizational-structure";
import {
  ORGANIZATIONAL_STRUCTURE_BASE_PATH,
  structureStats,
} from "../utils/organizational-structure";

type Company = { name: string; legalName: string; logo: string };

/**
 * Company entry on the structure list, laid out like the Company Profile
 * card; the tagline is replaced by the size of the organisation, so
 * vacancies show before opening the chart.
 */
export function StructureCompanyCard({
  company,
  structure,
}: {
  company: Company;
  structure: OrgStructure;
}) {
  // Counts follow the edits made on the chart (saved in this browser).
  const { root } = useOrgStructure(structure.slug, structure.root);
  const stats = structureStats(root);

  return (
    <Link
      href={`${ORGANIZATIONAL_STRUCTURE_BASE_PATH}/${structure.slug}`}
      className="group/company block h-full rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card className="grid h-full grid-cols-[6.5rem_minmax(0,1fr)] gap-0 py-0 transition-shadow group-hover/company:shadow-md sm:grid-cols-[11rem_minmax(0,1fr)]">
        <div className="flex items-center justify-center bg-white p-5">
          <Image
            src={company.logo}
            alt=""
            width={160}
            height={160}
            className="size-16 object-contain transition-transform duration-300 group-hover/company:scale-110 motion-reduce:transition-none sm:size-24"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1.5 border-l p-5">
          <div>
            <h3 className="font-heading text-lg leading-snug font-semibold tracking-tight">
              {company.name}
            </h3>
            <p className="text-sm text-muted-foreground">{company.legalName}</p>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Badge variant="secondary">
              {stats.positions} {stats.positions === 1 ? "position" : "positions"}
            </Badge>
            <Badge variant="secondary">
              {stats.people} {stats.people === 1 ? "person" : "people"}
            </Badge>
            {stats.vacant > 0 && (
              <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {stats.vacant} vacant
              </Badge>
            )}
          </div>
          <p className="mt-auto flex items-center gap-2 pt-3 text-sm font-medium">
            Click to view details
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] group-hover/company:translate-x-0.5 group-hover/company:bg-secondary group-hover/company:text-secondary-foreground group-focus-visible/company:bg-secondary group-focus-visible/company:text-secondary-foreground motion-reduce:transition-none">
              <ArrowRightIcon aria-hidden className="size-4" />
            </span>
          </p>
        </div>
      </Card>
    </Link>
  );
}
