export type ApiPayload = Record<string, unknown>;

/** Safe placeholder: configure an approved GAS endpoint before enabling requests. */
export async function callBackend(_payload: ApiPayload): Promise<never> {
  throw new Error("Backend is not configured in the React migration scaffold.");
}
