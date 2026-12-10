import type { z } from "zod";

import type { employeeSchema } from "../schemas/employee.schema";

export type Employee = z.infer<typeof employeeSchema>;

export type EmployeeChange =
  | {
      type: "save";
      record: Employee;
      isNew: boolean;
      expectedUpdatedAt?: string;
    }
  | { type: "delete"; id: string };
