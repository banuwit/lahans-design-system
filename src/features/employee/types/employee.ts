import type { z } from "zod";

import type { employeeSchema } from "../schemas/employee.schema";
import type { EMPLOYEE_DEPARTMENTS, EMPLOYEE_STATUSES } from "../utils/employee-options";

export type Employee = z.infer<typeof employeeSchema>;
export type EmployeeDepartment = (typeof EMPLOYEE_DEPARTMENTS)[number];
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export type EmployeeChange =
  | {
      type: "save";
      record: Employee;
      isNew: boolean;
      expectedUpdatedAt?: string;
    }
  | { type: "delete"; id: string };
