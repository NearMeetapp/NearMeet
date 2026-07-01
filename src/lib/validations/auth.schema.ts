import { z } from "zod";

export const verifySignatureSchema = z.object({
  walletAddress: z.string().min(2),
  signature: z.string().min(1),
  publicKey: z.string().min(1),
  nonce: z.string().min(1),
});

export type VerifySignatureFormValues = z.infer<typeof verifySignatureSchema>;
