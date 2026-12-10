"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { EMPLOYEE_STATUSES, statusLabels } from "../utils/employee-options";

const ALL = "all";

const tabs = [
  { value: ALL, label: "All Status" },
  ...EMPLOYEE_STATUSES.map((status) => ({ value: status, label: statusLabels[status] })),
];

/** Tab status pegawai di toolbar tabel: All Status / Active / Inactive. */
export function EmployeeStatusTabs({
  value,
  onValueChange,
}: {
  value: string | null;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <Tabs
      value={value ?? ALL}
      onValueChange={(next) => onValueChange(next === ALL ? null : String(next))}
    >
      <TabsList aria-label="Employee status">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="flex-none px-3">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
