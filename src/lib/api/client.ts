import type { ApiResponse } from "@/types/api.types";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiFetch<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    credentials: init?.credentials ?? "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const payload = (await response.json().catch(() => ({}))) as ApiResponse<T>;

  if (!response.ok) {
    throw new ApiClientError(
      payload.error ?? payload.message ?? "Request failed",
      response.status,
      payload.error,
    );
  }

  if (payload.data !== undefined) {
    return payload.data;
  }

  return payload as T;
}
