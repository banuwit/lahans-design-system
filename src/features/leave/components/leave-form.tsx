"use client";

import {
  CrudForm,
  type CrudField,
  type CrudFormProps,
} from "@/components/crud/crud-form";
import { leaveSchema } from "../schemas/leave.schema";
import type { LeaveRequest } from "../types/leave";
import { typeOptions } from "../utils/leave-options";

type EmployeeOption = { value: string; label: string; description?: string };

/** Form pengajuan cuti. Status selalu dimulai dari Pending; approve/reject lewat panel detail. */
export function LeaveForm({
  employeeOptions,
  ...props
}: CrudFormProps<LeaveRequest> & { employeeOptions: EmployeeOption[] }) {
  const fields: CrudField<LeaveRequest>[] = [
    {
      name: "employeeId",
      label: "Employee",
      type: "select",
      required: true,
      options: employeeOptions,
      placeholder: "Select an employee",
      wide: true,
    },
    {
      name: "type",
      label: "Leave type",
      type: "select",
      required: true,
      options: typeOptions,
      wide: true,
    },
    { name: "startDate", label: "Start date", type: "date", required: true },
    {
      name: "endDate",
      label: "End date",
      type: "date",
      required: true,
      description:
        "Same as the start date for one day. Weekends aren’t counted.",
    },
    {
      name: "reason",
      label: "Reason",
      type: "textarea",
      required: true,
      placeholder: "e.g. Family event out of town",
      wide: true,
    },
  ];
  return (
    <CrudForm<LeaveRequest>
      {...props}
      schema={leaveSchema}
      fields={fields}
      submitLabel="Save leave request"
      fieldsClassName="sm:grid sm:grid-cols-2 sm:content-start sm:items-start sm:gap-x-4"
      defaults={{
        employeeId: "",
        type: "annual",
        startDate: "",
        endDate: "",
        reason: "",
        status: "pending",
        reviewedAt: "",
        reviewNote: "",
      }}
    />
  );
}
