/** Lets `requireAuth` attach the authenticated user to the request. */
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string };
    }
  }
}

export {};
