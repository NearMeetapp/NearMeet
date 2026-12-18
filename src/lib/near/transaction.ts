"use client";

import type { NearWalletBase } from "@hot-labs/near-connect";

import type { ContractCallPayload } from "@/types/near.types";

export interface SignedNearTransaction {
  transactionHash: string;
}

/** Sign and broadcast a contract call via the connected NEAR wallet (near-connect). */
export async function signContractCall(
  wallet: NearWalletBase,
  accountId: string,
  payload: ContractCallPayload,
): Promise<SignedNearTransaction> {
  const result = await wallet.signAndSendTransaction({
    signerId: accountId,
    receiverId: payload.contractId,
    actions: [
      {
        type: "FunctionCall",
        params: {
          methodName: payload.methodName,
          args: payload.args as object,
          gas: payload.gas ?? "300000000000000",
          deposit: payload.deposit ?? "0",
        },
      },
    ],
  });

  const outcome = result as {
    transaction?: { hash?: string };
    transaction_outcome?: { id?: string };
  };
  const txHash = outcome.transaction?.hash ?? outcome.transaction_outcome?.id;

  if (!txHash) {
    throw new Error("Transaction submitted but hash was not returned");
  }

  return { transactionHash: txHash };
}
