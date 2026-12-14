import type { AuthTokenPayload } from "../utils/jwt.js";

declare global {
  namespace Express {
    interface Request {
      // Filled in by the "authenticate" middleware after a valid login token.
      auth?: AuthTokenPayload;
    }
  }
}

export {};