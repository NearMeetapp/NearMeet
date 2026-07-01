"use client";

import type { WalletSelector } from "@near-wallet-selector/core";
import { transactions } from "near-api-js";

import type { ContractCallPayload } from "@/types/near.types";

export interface SignedNearTransaction {
  transactionHash: string;
}

/** Sign and broadcast a contract call via the connected NEAR wallet. */
export async function signContractCall(
  selector: WalletSelector,
  accountId: string,
  payload: ContractCallPayload,
): Promise<SignedNearTransaction> {
  const wallet = await selector.wallet();
  if (!wallet.signAndSendTransaction) {
    throw new Error("Wallet does not support transaction signing");
  }

  const result = await wallet.signAndSendTransaction({
    signerId: accountId,
    receiverId: payload.contractId,
    actions: [
      transactions.functionCall(
        payload.methodName,
        payload.args,
        BigInt(payload.gas ?? "300000000000000"),
        BigInt(payload.deposit ?? "0"),
      ),
    ],
  });

  const txHash =
    (result as { transaction?: { hash?: string } })?.transaction?.hash ??
    (result as { transaction_outcome?: { id?: string } })?.transaction_outcome?.id;

  if (!txHash) {
    throw new Error("Transaction submitted but hash was not returned");
  }

  return { transactionHash: txHash };
}
