"use client";

import type { WalletSelector } from "@near-wallet-selector/core";
import { setupWalletSelector } from "@near-wallet-selector/core";
import { setupModal, type WalletSelectorModal } from "@near-wallet-selector/modal-ui";
import { setupHereWallet } from "@near-wallet-selector/here-wallet";
import { setupMeteorWallet } from "@near-wallet-selector/meteor-wallet";
import { setupMyNearWallet } from "@near-wallet-selector/my-near-wallet";
import { setupNightly } from "@near-wallet-selector/nightly";
import { setupSender } from "@near-wallet-selector/sender";

import { nearConfig } from "@/config/near";

import "@near-wallet-selector/modal-ui/styles.css";

let selectorInstance: WalletSelector | null = null;
let modalInstance: WalletSelectorModal | null = null;
let initPromise: Promise<{ selector: WalletSelector; modal: WalletSelectorModal }> | null = null;

export async function initWalletSelector(): Promise<{
  selector: WalletSelector;
  modal: WalletSelectorModal;
}> {
  if (selectorInstance && modalInstance) {
    return { selector: selectorInstance, modal: modalInstance };
  }

  if (initPromise) return initPromise;

  initPromise = (async () => {
    const selector = await setupWalletSelector({
      network: nearConfig.networkId,
      debug: process.env.NODE_ENV === "development",
      modules: [
        setupMyNearWallet(),
        setupHereWallet(),
        setupSender(),
        setupMeteorWallet(),
        setupNightly(),
      ],
    });

    const modal = setupModal(selector, {
      contractId: nearConfig.contractId ?? "nearmeet.testnet",
    });

    selectorInstance = selector;
    modalInstance = modal;

    return { selector, modal };
  })();

  return initPromise;
}

export function getWalletSelector(): WalletSelector | null {
  return selectorInstance;
}

export function getWalletModal(): WalletSelectorModal | null {
  return modalInstance;
}
