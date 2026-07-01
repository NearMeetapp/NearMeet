export interface AuthSession {
  userId: string;
  walletAddress: string;
  displayName: string | null;
  profileImage: string | null;
  network: string;
  sessionId: string;
  iat: number;
  exp: number;
}

export interface AuthNonce {
  nonce: string;
  message: string;
  expiresAt: Date;
}

export interface VerifySignatureInput {
  walletAddress: string;
  signature: string;
  publicKey: string;
  nonce: string;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: string;
    walletAddress: string;
    displayName: string | null;
    profileImage: string | null;
  };
  error?: string;
}
