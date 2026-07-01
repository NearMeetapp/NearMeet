"use client";

import * as React from "react";
import { Link2, RefreshCw, Shield } from "lucide-react";

import { createMeetingOnChain, syncMeeting } from "@/actions/near.actions";
import { ExplorerLink } from "@/components/blockchain/explorer-link";
import { OnChainBadge } from "@/components/blockchain/on-chain-badge";
import { NetworkBadge } from "@/components/auth/network-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { featureFlags } from "@/config/features";
import { nearConfig, nearNetwork } from "@/config/near";
import { useWallet } from "@/hooks/use-wallet";
import { signContractCall } from "@/lib/near/transaction";
import { toast } from "@/lib/toast";
import type { OnChainMeetingDetail } from "@/types/near.types";

interface BlockchainSectionProps {
  meetingId: string;
  hostWallet: string;
  onChain?: OnChainMeetingDetail | null;
  onSynced?: () => void;
}

export function BlockchainSection({
  meetingId,
  hostWallet,
  onChain,
  onSynced,
}: BlockchainSectionProps) {
  const { accountId, selector, isConnected } = useWallet();
  const [loading, setLoading] = React.useState(false);
  const [localOnChain, setLocalOnChain] = React.useState(onChain ?? null);

  React.useEffect(() => {
    setLocalOnChain(onChain ?? null);
  }, [onChain]);

  if (!featureFlags.smartContract) {
    return (
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4" />
            Blockchain
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Smart contract integration is disabled. Enable{" "}
          <code className="text-xs">NEXT_PUBLIC_ENABLE_SMART_CONTRACT</code> to register meetings on NEAR.
        </CardContent>
      </Card>
    );
  }

  const registerOnChain = async () => {
    if (!selector || !accountId) {
      toast.error("Connect your NEAR wallet first");
      return;
    }
    if (accountId !== hostWallet) {
      toast.error("Only the meeting host wallet can register on-chain");
      return;
    }

    setLoading(true);
    try {
      const { call } = await createMeetingOnChain({ meetingId });
      const { transactionHash } = await signContractCall(selector, accountId, call);
      const syncResult = await syncMeeting({
        meetingId,
        transactionHash,
        signerAccountId: accountId,
      });
      setLocalOnChain(syncResult.onChainMeeting);
      toast.success("Meeting registered on NEAR");
      onSynced?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : "On-chain registration failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const resync = async () => {
    if (!localOnChain?.transactionHash || !accountId) return;
    setLoading(true);
    try {
      const syncResult = await syncMeeting({
        meetingId,
        transactionHash: localOnChain.transactionHash,
        signerAccountId: accountId,
      });
      setLocalOnChain(syncResult.onChainMeeting);
      toast.success("Blockchain record synced");
      onSynced?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sync failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card variant="glass">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Shield className="h-4 w-4" />
          Blockchain
        </CardTitle>
        {localOnChain && (
          <OnChainBadge
            verified={localOnChain.isVerified}
            status={localOnChain.verificationStatus}
          />
        )}
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Network</p>
            <NetworkBadge network={nearNetwork} className="mt-1" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Contract ID</p>
            <p className="mt-1 break-all font-mono text-xs">
              {localOnChain?.contractId ?? nearConfig.contractId ?? "Not configured"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Owner Wallet</p>
            <p className="mt-1 break-all font-mono text-xs">
              {localOnChain?.ownerWallet ?? hostWallet}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Meeting Hash</p>
            <p className="mt-1 break-all font-mono text-xs">
              {localOnChain?.meetingHash ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Transaction Hash</p>
            <p className="mt-1 break-all font-mono text-xs">
              {localOnChain?.transactionHash ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Block Height</p>
            <p className="mt-1 font-mono text-xs">{localOnChain?.blockHeight ?? "—"}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!localOnChain?.isVerified && (
            <Button
              size="sm"
              onClick={() => void registerOnChain()}
              disabled={loading || !isConnected}
            >
              <Link2 className="mr-1.5 h-3.5 w-3.5" />
              Register on NEAR
            </Button>
          )}
          {localOnChain?.transactionHash && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void resync()}
                disabled={loading}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Sync
              </Button>
              <ExplorerLink
                network={localOnChain.network}
                type="transaction"
                id={localOnChain.transactionHash}
              />
            </>
          )}
          {(localOnChain?.contractId ?? nearConfig.contractId) && (
            <ExplorerLink
              network={nearNetwork}
              type="contract"
              id={localOnChain?.contractId ?? nearConfig.contractId!}
              label="Contract"
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
