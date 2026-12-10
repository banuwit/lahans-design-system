import { ArrowDownIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { DashboardCustomer } from "@/mocks/dashboard-main.mock";

import { usdWhole } from "../utils/format";

/**
 * Opening banner of the dashboard. Its gradient is built from the active app's
 * colors (--app-sidebar-dark → --app-sidebar-light), so it follows the
 * AppSwitcher the same way the sidebar does. Text sits on the dark end so it
 * stays legible for light app colors like Impact's yellow.
 */
export function DashboardHero({
  customers,
}: {
  customers: readonly DashboardCustomer[];
}) {
  const overdue = customers.filter((customer) => customer.billing === "Overdue");
  const atRisk = overdue.reduce((sum, customer) => sum + customer.mrr, 0);
  const stats = [
    { label: "Customers", value: customers.length.toString() },
    {
      label: "Paying",
      value: customers.filter((customer) => customer.mrr > 0).length.toString(),
    },
    {
      label: "Monthly revenue",
      value: usdWhole.format(customers.reduce((sum, customer) => sum + customer.mrr, 0)),
    },
  ];

  return (
    <section
      aria-labelledby="dashboard-hero-title"
      data-slot="dashboard-hero"
      className="relative isolate overflow-hidden rounded-xl px-6 py-7 text-white shadow-surface sm:px-8"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(120% 140% at 85% 20%, rgb(255 255 255 / 0.16) 0, transparent 40%), linear-gradient(135deg, var(--app-sidebar-dark, #8e222b) 0%, var(--app-sidebar-dark, #8e222b) 35%, color-mix(in oklab, var(--app-sidebar-light, #e92229) 45%, var(--app-sidebar-dark, #8e222b)) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute -top-20 -right-16 -z-10 size-72 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.14),transparent_65%)]"
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-xl flex-col gap-2">
          <h2
            id="dashboard-hero-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Welcome back, User
          </h2>
          <p className="text-sm leading-relaxed text-white/80">
            {overdue.length} {overdue.length === 1 ? "account is" : "accounts are"} overdue,
            holding {usdWhole.format(atRisk)} in monthly revenue. Follow up before the end
            of the week.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              render={<a href="#needs-attention" />}
              className="bg-white text-zinc-900 hover:bg-white/90"
            >
              <ArrowDownIcon data-icon="inline-start" />
              Review overdue accounts
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/employee/new" />}
              variant="ghost"
              className="border border-white/25 bg-white/15 text-white hover:bg-white/25 hover:text-white"
            >
              <UserPlusIcon data-icon="inline-start" />
              Add employee
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex min-w-24 flex-col gap-1 rounded-lg border border-white/20 bg-white/10 px-4 py-3"
            >
              <dt className="text-xs text-white/75">{stat.label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
