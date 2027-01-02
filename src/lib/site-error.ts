// An error this site raises itself, outside the code shared with the order engine. `code` is the
// key of its text in the dictionary (`trade.errors.site`); `message` is for the console.
export type SiteErrorCode =
  | "not_configured"
  | "wrong_rpc"
  | "bad_wallet_signature"
  | "different_message"
  | "wallet_not_connected"
  | "no_versioned_transactions"
  | "approval_failed"
  | "unreadable_account";

export class SiteError extends Error {
  constructor(
    readonly code: SiteErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "SiteError";
  }
}
