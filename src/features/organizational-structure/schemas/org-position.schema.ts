import { z } from "zod";

import type { OrgPosition } from "../types/organizational-structure";

const holderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the person’s name.")
    .max(80, "Use 80 characters or fewer."),
  photo: z.string().optional(),
  note: z
    .string()
    .trim()
    .max(60, "Use 60 characters or fewer.")
    .transform((value) => value || undefined)
    .optional(),
});

/** The position form: title, grade, staff flag and the people holding it. */
export const positionDraftSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter the position title.")
    .max(80, "Use 80 characters or fewer."),
  level: z
    .string()
    .trim()
    .max(40, "Use 40 characters or fewer.")
    .transform((value) => value || undefined)
    .optional(),
  staff: z.boolean(),
  holders: z
    .array(holderSchema)
    .max(50, "A position lists up to 50 people.")
    .superRefine((holders, context) => {
      const seen = new Set<string>();
      holders.forEach((holder, index) => {
        const key = holder.name.toLowerCase();
        if (seen.has(key)) {
          context.addIssue({
            code: "custom",
            path: [index, "name"],
            message: "This person is already listed for this position.",
          });
        }
        seen.add(key);
      });
    }),
  parentId: z.string().optional(),
});

/** A stored structure: the whole tree, every position with its id. */
export const orgPositionSchema: z.ZodType<OrgPosition> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    level: z.string().optional(),
    holders: z.array(
      z.object({
        name: z.string().min(1),
        photo: z.string().optional(),
        note: z.string().optional(),
      }),
    ),
    staff: z.boolean().optional(),
    reports: z.array(orgPositionSchema).optional(),
  }),
);
