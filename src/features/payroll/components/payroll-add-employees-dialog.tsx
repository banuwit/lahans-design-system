"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Employee } from "@/features/employee/types/employee";
import { branchLabels, gradeLabels } from "@/features/employee/utils/employee-options";

/** Pilih pegawai aktif yang belum ada di penggajian untuk ditambahkan. */
export function PayrollAddEmployeesDialog({
  open,
  onOpenChange,
  candidates,
  error,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: readonly Employee[];
  error: string;
  onAdd: (employees: Employee[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const text = query.trim().toLowerCase();
  const visible = candidates.filter((employee) =>
    [employee.name, employee.employeeId, employee.position].some((value) =>
      value.toLowerCase().includes(text),
    ),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setQuery("");
          setPicked([]);
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add more employees</DialogTitle>
          <DialogDescription>
            Payslips are built from each employee’s default basic salary and allowances; adjust them after adding.
          </DialogDescription>
        </DialogHeader>
        <Input
          type="search"
          placeholder="Search by name, employee ID, or position…"
          aria-label="Search employees"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <ul className="-mx-1 flex max-h-80 flex-col overflow-y-auto px-1">
          {visible.length === 0 ? (
            <li className="py-8 text-center text-sm text-muted-foreground">
              {candidates.length === 0
                ? "All active employees are already in this payroll run."
                : "No employees found."}
            </li>
          ) : (
            visible.map((employee) => (
              <li key={employee.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/60">
                  <Checkbox
                    checked={picked.includes(employee.id)}
                    onCheckedChange={(checked) =>
                      setPicked(
                        checked
                          ? [...picked, employee.id]
                          : picked.filter((id) => id !== employee.id),
                      )
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{employee.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      <span className="font-mono">{employee.employeeId}</span> · {employee.position} ·{" "}
                      {gradeLabels[employee.grade]}
                      {employee.branch && ` · ${branchLabels[employee.branch]}`}
                    </span>
                  </span>
                </label>
              </li>
            ))
          )}
        </ul>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={picked.length === 0}
            onClick={() => onAdd(candidates.filter((employee) => picked.includes(employee.id)))}
          >
            Add{picked.length > 0 && ` (${picked.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
