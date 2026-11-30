
import pool from "../../config/db.js";

export type UserRole = "attendee" | "organizer";

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export type SafeUser = Omit<UserRecord, "password">;

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Find user by email
export const findUserByEmail = async (
  email: string
): Promise<UserRecord | null> => {
  const result = await pool.query<UserRecord>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] ?? null;
};

// Create a new user
export const createUser = async (
  userData: CreateUserData
): Promise<SafeUser> => {
  const result = await pool.query<SafeUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [
      userData.name,
      userData.email,
      userData.password,
      userData.role,
    ]
  );

  return result.rows[0]!;
};
