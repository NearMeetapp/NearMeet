import "server-only";

import type {
  EgressClient,
  IngressClient,
  RoomServiceClient,
} from "livekit-server-sdk";

import { livekitEnv } from "./config";

let roomClient: RoomServiceClient | null = null;
let egressClient: EgressClient | null = null;
let ingressClient: IngressClient | null = null;

async function loadRoomServiceClient(): Promise<RoomServiceClient> {
  if (!roomClient) {
    const { RoomServiceClient: Client } = await import("livekit-server-sdk");
    roomClient = new Client(
      livekitEnv.serverUrl,
      livekitEnv.apiKey,
      livekitEnv.apiSecret,
    );
  }
  return roomClient;
}

async function loadEgressClient(): Promise<EgressClient> {
  if (!egressClient) {
    const { EgressClient: Client } = await import("livekit-server-sdk");
    egressClient = new Client(
      livekitEnv.serverUrl,
      livekitEnv.apiKey,
      livekitEnv.apiSecret,
    );
  }
  return egressClient;
}

async function loadIngressClient(): Promise<IngressClient> {
  if (!ingressClient) {
    const { IngressClient: Client } = await import("livekit-server-sdk");
    ingressClient = new Client(
      livekitEnv.serverUrl,
      livekitEnv.apiKey,
      livekitEnv.apiSecret,
    );
  }
  return ingressClient;
}

export const livekitClients = {
  room: loadRoomServiceClient,
  egress: loadEgressClient,
  ingress: loadIngressClient,
};

export function resetLiveKitClientsForTesting(): void {
  roomClient = null;
  egressClient = null;
  ingressClient = null;
}
