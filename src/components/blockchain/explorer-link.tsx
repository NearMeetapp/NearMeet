"use client";

import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { NearNetwork } from "@/types/near.types";
import {
  buildAccountExplorerUrl,
  buildContractExplorerUrl,
  buildTransactionExplorerUrl,
} from "@/utils/near/explorer";

interface ExplorerLinkProps {
  network: NearNetwork;
  type: "account" | "transaction" | "contract";
  id: string;
  label?: string;
  className?: string;
}

export function ExplorerLink({ network, type, id, label, className }: ExplorerLinkProps) {
  const href =
    type === "transaction"
      ? buildTransactionExplorerUrl(network, id)
      : type === "contract"
        ? buildContractExplorerUrl(network, id)
        : buildAccountExplorerUrl(network, id);

  return (
    <Button variant="outline" size="sm" className={className} asChild>
      <a href={href} target="_blank" rel="noopener noreferrer">
        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
        {label ?? "View on Explorer"}
      </a>
    </Button>
  );
}
