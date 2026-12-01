import { z } from "zod";

export const subscribeSchema = z.object({
  name: z.string().trim().min(1, { message: "נא למלא שם" }).max(100, { message: "השם ארוך מדי" }),
  email: z
    .string()
    .trim()
    .min(1, { message: "נא למלא כתובת מייל" })
    .max(150, { message: "המייל ארוך מדי" })
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/u, { message: "נא למלא כתובת מייל תקינה" }),
});

export type SubscribeInput = z.infer<typeof subscribeSchema>;
