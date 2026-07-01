import { describe, expect, it } from "vitest";

import {
  buildAccountExplorerUrl,
  buildContractExplorerUrl,
  buildTransactionExplorerUrl,
  getExplorerConfig,
} from "@/utils/near/explorer";

describe("NEAR explorer URLs", () => {
  it("builds testnet transaction URL via NearBlocks", () => {
    expect(buildTransactionExplorerUrl("testnet", "ABC123")).toBe(
      "https://testnet.nearblocks.io/txns/ABC123",
    );
  });

  it("builds mainnet contract URL", () => {
    expect(buildContractExplorerUrl("mainnet", "nearmeet.near")).toBe(
      "https://nearblocks.io/address/nearmeet.near",
    );
  });

  it("builds account explorer URL", () => {
    expect(buildAccountExplorerUrl("testnet", "alice.testnet")).toBe(
      "https://testnet.nearblocks.io/address/alice.testnet",
    );
  });

  it("includes NEAR Explorer URL in config", () => {
    const config = getExplorerConfig("testnet");
    expect(config.nearExplorer).toContain("explorer.testnet.near.org");
    expect(config.nearBlocks).toContain("nearblocks.io");
  });
});
