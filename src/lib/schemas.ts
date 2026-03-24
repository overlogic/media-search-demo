import { z } from "zod";

export const rawMediaItemSchema = z.object({
  suchtext: z.string().min(1),
  bildnummer: z.string().regex(/^\d+$/, "Expected numeric string"),
  fotografen: z.string().min(1),
  datum: z.string().regex(/^\d{2}\.\d{2}\.\d{4}$/, "Expected DD.MM.YYYY format"),
  hoehe: z.string().regex(/^\d+$/, "Expected numeric string").default("0"),
  breite: z.string().regex(/^\d+$/, "Expected numeric string").default("0"),
});

export const rawMediaItemsSchema = z.union([
  rawMediaItemSchema.transform((item) => [item]),
  z.array(rawMediaItemSchema).min(1),
]);

export type RawMediaItem = z.infer<typeof rawMediaItemSchema>;
