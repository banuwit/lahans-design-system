import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusLabels, statusTones } from "@/features/sales/invoice/utils/sales-invoice-format";

import type { CustomerRow } from "../types/sales-dashboard";
import { formatRupiah, plural } from "../utils/format";

/** Largest customers this month and how much each still owes. */
export function TopCustomers({
  monthLabel,
  rows,
}: {
  monthLabel: string;
  rows: readonly CustomerRow[];
}) {
  return (
    <Card className="min-w-0 shrink-0">
      <CardHeader>
        <CardTitle>Top 10 Customers</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No {monthLabel} invoices yet.
          </p>
        ) : (
          <Table containerProps={{ className: "rounded-lg border" }}>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead className="text-right">Invoiced</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead className="text-right">Oldest unpaid</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.code}>
                  <TableCell>
                    <div className="flex max-w-80 min-w-40 flex-col">
                      <span className="truncate font-medium">{row.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {row.code} - {row.segment}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="whitespace-nowrap">{row.branch}</span>
                      <span className="text-xs whitespace-nowrap text-muted-foreground">
                        {row.salesperson}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    {formatRupiah(row.invoiced)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    {formatRupiah(row.outstanding)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    {row.oldestOpenDays > 0 ? plural(row.oldestOpenDays, "day") : "–"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={statusTones[row.status]}>{statusLabels[row.status]}</StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
