import { describe, expect, it, vi } from "vitest";

const mockSignMessage = vi.fn();
const mockConnect = vi.fn();
const mockDisconnect = vi.fn();

vi.mock("@/lib/near/connector", () => ({
  getNearConnector: vi.fn(() => ({
    connect: mockConnect,
    disconnect: mockDisconnect,
    getConnectedWallet: vi.fn(() =>
      Promise.reject(new Error("No wallet")),
    ),
    on: vi.fn(),
    off: vi.fn(),
    wallet: vi.fn(() =>
      Promise.resolve({
        manifest: { id: "my-near-wallet" },
        signMessage: mockSignMessage,
        getAccounts: vi.fn(() =>
          Promise.resolve([{ accountId: "alice.near", publicKey: "ed25519:abc" }]),
        ),
      }),
    ),
  })),
  hexToUint8Array: (hex: string) => {
    const normalized = hex.startsWith("0x") ? hex.slice(2) : hex;
    const bytes = new Uint8Array(normalized.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Number.parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  },
}));

describe("mock wallet auth flow", () => {
  it("simulates signMessage response", async () => {
    mockSignMessage.mockResolvedValue({
      accountId: "alice.near",
      publicKey: "ed25519:abc",
      signature: "mock-signature",
    });

    const signed = await mockSignMessage({
      message: "Sign this message",
      nonce: new Uint8Array(32),
      recipient: "nearmeet.near",
      network: "mainnet",
    });

    expect(signed.accountId).toBe("alice.near");
    expect(signed.signature).toBeTruthy();
  });
});
