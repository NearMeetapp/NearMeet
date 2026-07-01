"use client";

import { Copy, ExternalLink, LogOut } from "lucide-react";

import { WalletAvatar, formatWalletAddress } from "@/components/auth/wallet-avatar";
import { NetworkBadge } from "@/components/auth/network-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWallet } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { nearConfig } from "@/config/near";
import { toast } from "@/lib/toast";

export interface WalletDropdownProps {
  className?: string;
}

export function WalletDropdown({ className }: WalletDropdownProps) {
  const wallet = useWallet();
  const { logout, user } = useAuth();

  const address = user?.walletAddress ?? wallet.accountId;

  if (!address) {
    return null;
  }

  const explorerUrl = `${nearConfig.explorerUrl}/address/${address}`;

  const copyAddress = async () => {
    await navigator.clipboard.writeText(address);
    toast.success("Address copied to clipboard");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className={className} aria-label="Wallet menu">
          <WalletAvatar address={address} size="sm" />
          <span className="ml-2 hidden font-mono text-sm sm:inline">
            {formatWalletAddress(address)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Connected Wallet</span>
            <span className="truncate font-mono text-sm">{address}</span>
            <NetworkBadge network={wallet.network} className="mt-1 w-fit" />
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void copyAddress()}>
          <Copy className="mr-2 h-4 w-4" />
          Copy Address
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="mr-2 h-4 w-4" />
            View on Explorer
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => void logout()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
