"use client";

import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";

export function CopyAddressButton({ address }: { address: string }) {
  const copy = async () => {
    await navigator.clipboard.writeText(address);
    toast.success("Address copied");
  };

  return (
    <Button variant="outline" onClick={() => void copy()}>
      <Copy className="mr-2 h-4 w-4" />
      Copy Address
    </Button>
  );
}
