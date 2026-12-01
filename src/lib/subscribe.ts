import { z } from "zod";

export const subscribeSchema = z.object({
  name: z.string().trim().min(1, { message: "נא למלא שם" }).max(100, { message: "השם ארוך מדי" }),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\- ]{9,15}$/u, { message: "נא למלא מספר טלפון תקין" }),
});
