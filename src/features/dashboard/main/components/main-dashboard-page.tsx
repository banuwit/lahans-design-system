import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import {
  attendanceToday,
  dashboardAgenda,
  dashboardAsOf,
  payrollCutoff,
  pendingLeaveRequests,
  previousMonthDailySales,
  salesTargetMonth,
} from "@/mocks/dashboard-main.mock";
import { initialEmployees } from "@/mocks/employee.mock";
import { initialSalesInvoices } from "@/mocks/sales-invoice.mock";
import { initialSalesReturns } from "@/mocks/sales-return.mock";

import type { KpiItem } from "../types/dashboard";
import {
  buildActionQueue,
  receivablesSummary,
  returnsSummary,
  salesByBranch,
  salesSummary,
} from "../utils/dashboard-data";
import { daysBetween, formatRupiahCompact } from "../utils/format";
import { ActionQueue } from "./action-queue";
import { AgendaPanel } from "./agenda-panel";
import { DashboardHero } from "./dashboard-hero";
import { RankedBars } from "./ranked-bars";
import { SalesTrajectory } from "./sales-trajectory";
import { WorkforceByDivision } from "./workforce-by-division";

/**
 * Main dashboard: one screen that summarises every sidebar section and links
 * into it. Sales, returns, and headcount are derived from each module's mock
 * data, so the numbers match what the module pages show.
 */
export function MainDashboardPage() {
  const sales = salesSummary(
    initialSalesInvoices,
    previousMonthDailySales,
    dashboardAsOf,
    salesTargetMonth,
  );
  const receivables = receivablesSummary(initialSalesInvoices);
  const returns = returnsSummary(initialSalesReturns, dashboardAsOf);
  const activeEmployees = initialEmployees.filter((employee) => employee.status === "active").length;
  const growthLabel = `${sales.growth >= 0 ? "+" : "-"}${Math.abs(sales.growth * 100).toFixed(1)}%`;

  const kpis: KpiItem[] = [
    {
      label: "Sales this month",
      value: formatRupiahCompact(sales.monthToDate),
      section: "Operational",
      href: "/sales",
      delta: {
        value: growthLabel,
        direction: sales.growth > 0 ? "up" : sales.growth < 0 ? "down" : "flat",
        sentiment: sales.growth >= 0 ? "good" : "bad",
      },
      context: "vs Nov",
    },
    {
      label: "Open receivables",
      value: formatRupiahCompact(receivables.outstanding),
      section: "Operational",
      href: "/sales",
      context: `${receivables.overLimit.length} over limit`,
    },
    {
      label: "Active workforce",
      value: `${activeEmployees}`,
      section: "Human Resource",
      href: "/employee",
      context: `${attendanceToday.onLeave} on leave today`,
    },
    {
      label: "Sales returns",
      value: formatRupiahCompact(returns.approvedAmount),
      section: "Operational",
      href: "/sales",
      context: `${returns.pending.length} awaiting approval`,
    },
  ];

  const actions = buildActionQueue({
    receivables,
    returns,
    absent: attendanceToday.absent,
    pendingLeave: pendingLeaveRequests,
    payrollCutoffInDays: daysBetween(dashboardAsOf, payrollCutoff),
  });

  return (
    <AppBody>
      <PageHeading title="Overview" currentPage="Main" />
      <DashboardHero
        asOf={dashboardAsOf}
        userName="User"
        kpis={kpis}
        attendance={attendanceToday}
      />

      <div className="grid min-w-0 gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <SalesTrajectory
            series={sales.series}
            monthToDate={sales.monthToDate}
            projected={sales.projected}
            target={sales.target}
            targetProgress={sales.targetProgress}
          />
        </div>
        <ActionQueue items={actions} />
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <RankedBars
          title="Sales by branch"
          description="December invoices per branch"
          items={salesByBranch(initialSalesInvoices)}
          format={formatRupiahCompact}
          link={{ href: "/summary-sales", label: "Summary sales" }}
        />
        <WorkforceByDivision />
        <div className="min-w-0 lg:col-span-2 xl:col-span-1">
          <AgendaPanel items={dashboardAgenda} asOf={dashboardAsOf} />
        </div>
      </div>
    </AppBody>
  );
}
