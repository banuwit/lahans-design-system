import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

import type { CompanyProfile } from "../types/company-profile";
import { COMPANY_PROFILE_BASE_PATH } from "../utils/company-profile-path";
import { RichText } from "./rich-text";

/**
 * Company entry on the profile list: logo on a white stage beside the name,
 * legal name, and tagline, so a company can be recognised before opening it.
 */
export function CompanyCard({ company }: { company: CompanyProfile }) {
  return (
    <Link
      href={`${COMPANY_PROFILE_BASE_PATH}/${company.slug}`}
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
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            <RichText text={company.tagline} />
          </p>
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
