import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { salesInvoices } from "@/features/sales/invoice/utils/sales-invoice-data";
import { salesReturns } from "@/features/sales/return/utils/sales-return-data";
import {
  dashboardAsOf,
  previousMonthDailySales,
  salesTargetMonth,
} from "@/mocks/dashboard-main.mock";

import type { Kpi } from "../types/sales-dashboard";
import {
  formatLongDate,
  formatMonthName,
  formatPercent,
  formatRupiahCompact,
  plural,
} from "../utils/format";
import {
  breakdown,
  creditWatch,
  invoicesToDate,
  receivablesOverview,
  returnsOverview,
  salesPace,
  topCustomers,
} from "../utils/sales-dashboard-data";
import { CreditLimitWatch } from "./credit-limit-watch";
import { KpiStrip } from "@/components/kpi-strip";
import { PaceToTarget } from "./pace-to-target";
import { ReceivablesAging } from "./receivables-aging";
import { ReturnsPanel } from "./returns-panel";
import { SalesBreakdown } from "./sales-breakdown";
import { TopCustomers } from "./top-customers";

/**
 * Sales dashboard: is the month on track, where the sales come from, and how
 * much of it is still unpaid. Every number is derived from the Sales module's
 * invoices and returns, so it matches what the Sales page lists.
 */
export function SalesDashboardPage() {
  const asOf = dashboardAsOf;
  const monthLabel = formatMonthName(asOf);
  const previousMonthLabel = formatMonthName(asOf, -1);

  const invoices = invoicesToDate(salesInvoices, asOf);
  const pace = salesPace(invoices, previousMonthDailySales, asOf, salesTargetMonth);
  const receivables = receivablesOverview(invoices);
  const credit = creditWatch(invoices);
  const returns = returnsOverview(salesReturns, asOf, pace.monthToDate);
  const aged = receivables.buckets.find((bucket) => bucket.key === "aged");

  const kpis: Kpi[] = [
    {
      label: `${monthLabel} sales`,
      value: formatRupiahCompact(pace.monthToDate),
      delta: {
        value: formatPercent(Math.abs(pace.growth), 1),
        direction: pace.growth > 0 ? "up" : pace.growth < 0 ? "down" : "flat",
        sentiment: pace.growth >= 0 ? "good" : "bad",
      },
      context: `vs ${previousMonthLabel} at day ${pace.asOfDay}`,
    },
    {
      label: "Target reached",
      value: formatPercent(pace.targetProgress),
      progress: pace.targetProgress,
      context: `of ${formatRupiahCompact(pace.target)}, ${plural(pace.daysLeft, "day")} left`,
    },
    {
      label: "Open receivables",
      value: formatRupiahCompact(receivables.outstanding),
      context: `${plural(receivables.openCount, "invoice")}, ${aged?.count ?? 0} older than 7 days`,
    },
    {
      label: "Sales returns",
      value: formatRupiahCompact(returns.approvedAmount),
      context: `${formatPercent(returns.rate, 2)} of sales, ${returns.pending.length} awaiting approval`,
    },
  ];

  return (
    <AppBody>
      <PageHeading title="Sales" currentPage="Sales">
        <p className="text-sm text-muted-foreground">
          Month to date, through <time dateTime={asOf}>{formatLongDate(asOf)}</time>
        </p>
      </PageHeading>

      <KpiStrip items={kpis} />

      <div className="grid min-w-0 gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <PaceToTarget
            series={pace.series}
            monthLabel={monthLabel}
            previousMonthLabel={previousMonthLabel}
            asOfDay={pace.asOfDay}
            daysLeft={pace.daysLeft}
            monthToDate={pace.monthToDate}
            projected={pace.projected}
            target={pace.target}
            targetProgress={pace.targetProgress}
            averageDaily={pace.averageDaily}
            requiredDaily={pace.requiredDaily}
          />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <SalesBreakdown
            data={{
              branch: breakdown(invoices, (invoice) => invoice.branch, (invoice) => invoice.totalAmount),
              segment: breakdown(
                invoices,
                (invoice) => invoice.customer.segment,
                (invoice) => invoice.totalAmount,
              ),
              salesperson: breakdown(
                invoices,
                (invoice) => invoice.employee.name,
                (invoice) => invoice.totalAmount,
              ),
            }}
          />
        </div>
      </div>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ReceivablesAging
          invoiced={receivables.invoiced}
          collected={receivables.collected}
          collectionRate={receivables.collectionRate}
          buckets={receivables.buckets}
          unpaid={receivables.unpaid}
        />
        <CreditLimitWatch
          rows={credit.rows}
          unlimitedCount={credit.unlimitedCount}
          unlimitedAmount={credit.unlimitedAmount}
        />
        <div className="min-w-0 md:col-span-2 xl:col-span-1">
          <ReturnsPanel
            monthLabel={monthLabel}
            approvedAmount={returns.approvedAmount}
            rate={returns.rate}
            byBranch={returns.byBranch}
          />
        </div>
      </div>

      <TopCustomers monthLabel={monthLabel} rows={topCustomers(invoices, 10)} />
    </AppBody>
  );
}
