
import type { UserRole } from "../../modules/auth/auth.repository.js";

declare global {
  namespace Express {
    interface User {
      id: number;
      role: UserRole;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
