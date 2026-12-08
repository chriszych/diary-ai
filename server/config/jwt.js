import jwt from "jsonwebtoken";
import { env } from '../utils/env.js';

export const JWT_SECRET = env.JWT_SECRET;
console.log("JWT_SECRET:", JWT_SECRET);

export function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "1h",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export const jwtCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/",
};

export const JWT_MAX_AGE_MS = 60 * 60 * 1000;
