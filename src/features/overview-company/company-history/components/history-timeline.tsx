import { Card } from "@/components/ui/card";

import type { CompanyMilestone } from "../types/company-history";
import { RichText } from "./rich-text";

import "./history-timeline.css";

/**
 * Milestone timeline set as text, not boxes: the period leads each entry, the
 * rail runs beside it, and copy stays within a readable measure. The rail
 * fills with scroll (see history-timeline.css).
 */
export function HistoryTimeline({
  title,
  milestones,
}: {
  title: string;
  milestones: readonly CompanyMilestone[];
}) {
  return (
    // overflow-visible: a clipping Card would become the scroll container of
    // the rail's view timeline and freeze it.
    <Card className="gap-8 overflow-visible px-5 sm:px-8 sm:py-8">
      <h2 className="font-heading text-xl font-semibold tracking-tight">
        {title}
      </h2>

      <div className="relative">
        <span
          aria-hidden
          className="history-timeline-rail left-[0.4375rem] @3xl/main:left-[calc(9rem+1.5rem+0.4375rem)]"
        />
        <ol className="flex flex-col">
          {milestones.map((milestone) => (
            <li
              key={milestone.id}
              className="relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0 @3xl/main:grid-cols-[9rem_1rem_minmax(0,1fr)] @3xl/main:gap-x-6"
            >
              <p className="col-start-2 font-heading text-xl leading-7 font-semibold tracking-tight whitespace-nowrap text-primary-text tabular-nums @3xl/main:col-start-1 @3xl/main:row-start-1 @3xl/main:text-right">
                {milestone.period}
              </p>
              <span
                aria-hidden
                className="history-timeline-dot relative z-10 col-start-1 row-start-1 mt-1.5 size-4 rounded-full @3xl/main:col-start-2"
              />
              <div className="col-start-2 flex flex-col gap-3 pt-1 @3xl/main:col-start-3 @3xl/main:row-start-1 @3xl/main:pt-0">
                <h3 className="font-heading text-lg leading-7 font-semibold tracking-tight">
                  {milestone.title}
                </h3>
                {milestone.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="max-w-[70ch] leading-relaxed text-muted-foreground [&_strong]:text-foreground"
                  >
                    <RichText text={paragraph} />
                  </p>
                ))}
                {milestone.bullets && (
                  <ul className="flex flex-col gap-3">
                    {milestone.bullets.map((bullet) => (
                      <li key={bullet}>
                        <Card
                          size="sm"
                          className="h-full flex-row items-start gap-3 bg-secondary px-4 leading-relaxed text-muted-foreground [&_strong]:text-foreground"
                        >
                          <span
                            aria-hidden
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                          />
                          <p>
                            <RichText text={bullet} />
                          </p>
                        </Card>
                      </li>
                    ))}
                  </ul>
                )}
                {milestone.entities && (
                  <ul className="mt-1 grid gap-3 @xl/main:grid-cols-2 @6xl/main:grid-cols-4">
                    {milestone.entities.map((entity) => (
                      <li key={entity.code}>
                        <Card
                          size="sm"
                          className="h-full flex-row items-start gap-3 px-4"
                        >
                          <span className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-primary/10 px-2 text-xs font-semibold text-primary-text">
                            {entity.code}
                          </span>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <p className="leading-snug font-medium">
                              {entity.name}
                            </p>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {entity.role}
                            </p>
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
