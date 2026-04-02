export type BotIdentity = {
  ipLabel: string;
  deviceFingerprint: string;
  userAgentLabel: string;
};

export class BotHttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly path: string,
    public readonly bodySnippet?: string
  ) {
    super(message);
  }
}

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  identity: BotIdentity;
};

export class BotHttpClient {
  private cookieHeader = "";

  constructor(private readonly baseUrl: string) {}

  async request<T>(path: string, options: RequestOptions): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "content-type": "application/json",
        "x-ip-label": options.identity.ipLabel,
        "x-device-fingerprint": options.identity.deviceFingerprint,
        "x-user-agent-label": options.identity.userAgentLabel,
        cookie: this.cookieHeader
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const setCookie = response.headers.get("set-cookie");
    if (setCookie?.length) {
      this.cookieHeader = setCookie.split(";")[0] ?? this.cookieHeader;
    }

    const raw = await response.text();
    const contentType = response.headers.get("content-type") ?? "";
    let payload: T | null = null;

    if (contentType.includes("application/json")) {
      try {
        payload = JSON.parse(raw) as T;
      } catch {
        throw new BotHttpError(
          `Invalid JSON in response for ${path}`,
          response.status,
          path,
          raw.slice(0, 220)
        );
      }
    } else {
      throw new BotHttpError(
        `Non-JSON response for ${path}`,
        response.status,
        path,
        raw.slice(0, 220)
      );
    }

    if (!response.ok) {
      throw new BotHttpError(
        `HTTP ${response.status} ${path}`,
        response.status,
        path,
        raw.slice(0, 220)
      );
    }
    return payload;
  }
}
