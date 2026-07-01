import { describe, expect, it, vi } from "vitest";

const mockSignMessage = vi.fn();
const mockSignOut = vi.fn();
const mockShow = vi.fn();

vi.mock("@/lib/near/wallet-selector", () => ({
  initWalletSelector: vi.fn(() =>
    Promise.resolve({
      selector: {
        wallet: vi.fn(() =>
          Promise.resolve({
            signMessage: mockSignMessage,
            signOut: mockSignOut,
          }),
        ),
        store: {
          getState: vi.fn(() => ({
            accounts: [{ accountId: "alice.testnet", publicKey: "ed25519:abc" }],
            selectedWalletId: "my-near-wallet",
          })),
          observable: { subscribe: vi.fn() },
        },
      },
      modal: { show: mockShow },
    }),
  ),
}));

describe("mock wallet auth flow", () => {
  it("simulates signMessage response", async () => {
    mockSignMessage.mockResolvedValue({
      accountId: "alice.testnet",
      publicKey: "ed25519:abc",
      signature: "mock-signature",
    });

    const signed = await mockSignMessage({
      message: "Sign this message",
      nonce: Buffer.from("a".repeat(64), "hex"),
      recipient: "localhost",
    });

    expect(signed.accountId).toBe("alice.testnet");
    expect(signed.signature).toBeTruthy();
  });
});
