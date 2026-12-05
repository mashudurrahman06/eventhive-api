
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db.js";
import { env } from "../../config/env.js";
import AppError from "../../utils/appError.js";
import type { SignupInput, LoginInput } from "./auth.validation.js";

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

const createUserIntoDB = async (payload: SignupInput) => {
  const { name, email, password, role } = payload;

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query<User>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, password, role`,
      [name.trim(), email.toLowerCase().trim(), hashedPassword, role]
    );

    const user = result.rows[0];

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already exists");
    }

    throw error;
  }
};

const loginUserFromDB = async (payload: LoginInput) => {
  const { email, password } = payload;

  const result = await pool.query<User>(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email.toLowerCase().trim()]
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  createUserIntoDB,
  loginUserFromDB,
};
