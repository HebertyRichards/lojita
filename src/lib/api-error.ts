import { errorBodySchema, type ErrorBody, type ErrorCode } from "@/schemas/api-error";

const SIGNED_OUT_CODES: ErrorCode[] = ["UNAUTHORIZED", "ACCESS_EXPIRED", "SESSION_ENDED"];

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ErrorBody,
  ) {
    super(body.code);
    this.name = "ApiError";
  }

  static noAnswer(): ApiError {
    return new ApiError(0, { code: "NO_ANSWER", fields: {}, params: {} });
  }

  static async from(response: Response): Promise<ApiError> {
    const text = await response.text().catch(() => "");
    let body: unknown = {};
    try {
      body = JSON.parse(text);
    } catch {
      // Not from the API nor from the relay: the general message covers it.
    }
    return new ApiError(response.status, errorBodySchema.catch(errorBodySchema.parse({})).parse(body));
  }

  get code(): ErrorCode {
    return this.body.code;
  }

  get isSignedOut(): boolean {
    return SIGNED_OUT_CODES.includes(this.code);
  }

  get isTemporary(): boolean {
    return this.code === "NO_ANSWER" || this.status >= 500;
  }
}
