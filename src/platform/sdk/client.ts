export type NearMeetClientConfig = {
  baseUrl: string;
  apiKey: string;
  timeout?: number;
  retries?: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta?: { page?: number; total?: number; hasMore?: boolean };
};

export class NearMeetClient {
  private baseUrl: string;
  private apiKey: string;
  private timeout: number;
  private retries: number;

  constructor(config: NearMeetClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.apiKey = config.apiKey;
    this.timeout = config.timeout ?? 30_000;
    this.retries = config.retries ?? 2;
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let lastError: Error | null = null;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeout);
        const res = await fetch(`${this.baseUrl}/api/v1${path}`, {
          method,
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
        clearTimeout(timer);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
        return json.data as T;
      } catch (e) {
        lastError = e instanceof Error ? e : new Error(String(e));
        if (attempt === this.retries) break;
      }
    }
    throw lastError ?? new Error("Request failed");
  }

  organizations() {
    return this.request<Array<{ id: string; name: string; slug: string }>>("GET", "/organizations");
  }

  meetings(organizationId?: string) {
    const q = organizationId ? `?organizationId=${organizationId}` : "";
    return this.request<Array<{ id: string; code: string; name: string; status: string }>>(
      "GET",
      `/meetings${q}`,
    );
  }

  workspaces(organizationId: string) {
    return this.request<unknown[]>("GET", `/workspaces?organizationId=${organizationId}`);
  }

  analytics(organizationId: string) {
    return this.request<unknown>("GET", `/analytics?organizationId=${organizationId}`);
  }
}

export function createNearMeetClient(config: NearMeetClientConfig) {
  return new NearMeetClient(config);
}
