import bcrypt from "bcryptjs";
import db from "../config/db.js";
import {
  generateToken,
  JWT_MAX_AGE_MS,
  jwtCookieOptions,
} from "../config/jwt.js";
import {
  loginUserSchema,
  registerUserSchema,
  changePasswordSchema,
  changeEmailSchema,
} from "../../shared/index.js";

const saltRounds = 10;

export async function addUser(req, res) {
  const verifiedResult = registerUserSchema.safeParse({
    email: req.body.username?.toLowerCase(),
    password: req.body.password,
  });
  if (!verifiedResult.success) {
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation errors:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: fieldErrors,
    });
  }
  const { email, password } = verifiedResult.data;

  const checkResult = await db.query("SELECT id FROM users WHERE email = $1", [
    email,
  ]);
  if (checkResult.rows.length > 0) {
    console.log("Email already exists. Try logging in.");
    return res.status(409).json({
      success: false,
      message: "Email already exists. Try logging in.",
      errors: { email: "Email already exists. Try logging in." },
    });
  }

  const hash = await bcrypt.hash(password, saltRounds);

  await db.query("INSERT INTO users (email, password) VALUES ($1, $2)", [
    email,
    hash,
  ]);

  return res.status(201).json({
    success: true,
    message: "User created successfully, try login",
  });
}

export async function loginUser(req, res) {
  const verifiedResult = loginUserSchema.safeParse({
    email: req.body.username?.toLowerCase(),
    password: req.body.password,
  });

  if (!verifiedResult.success) {
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation errors:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: fieldErrors,
    });
  }
  const { email, password: loginPassword } = verifiedResult.data;

  const INVALID_CREDENTIALS_MESSAGE = {
    success: false,
    message: "Incorrect username or password",
    errors: { root: "Incorrect username or password" },
  };
  const result = await db.query(
    "SELECT id, email, password FROM users WHERE email = $1",
    [email]
  );

  const user = result.rows[0];

  if (!user) {
    console.log("User name not found");
    return res.status(401).json(INVALID_CREDENTIALS_MESSAGE);
  }

  const storedHashedPassword = user.password;

  const match =
    user && (await bcrypt.compare(loginPassword, storedHashedPassword));

  if (!match) {
    console.log("Password does not match");
    return res.status(401).json(INVALID_CREDENTIALS_MESSAGE);
  }

  const token = generateToken({ id: user.id, email: user.email });

  res.cookie("token", token, { ...jwtCookieOptions, maxAge: JWT_MAX_AGE_MS });

  return res.json({
    success: true,
    message: "Login successful",
  });
}

export function logoutUser(req, res) {
  res.clearCookie("token", jwtCookieOptions);

  return res.status(200).json({
    success: true,
    message: "Successfully logged out",
  });
}

export async function getUserData(req, res) {
  const userId = req.user.id;

  const result = await db.query(
    "SELECT email, created_at, updated_at FROM users WHERE id = $1",
    [userId]
  );

  if (result.rows.length === 0) {
    console.log("User not found");
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  res.json({
    success: true,
    message: "Data fetched successfully",
    data: result.rows[0],
  });
}

export async function deleteUser(req, res) {
  const userId = req.user.id;

  const result = await db.query(
    "DELETE FROM users WHERE id = $1 RETURNING id, email",
    [userId]
  );

  if (result.rowCount === 0) {
    console.log("User not found");
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  res.clearCookie("token", jwtCookieOptions);

  return res.json({
    success: true,
    message: "User deleted",
  });
}

export async function updatePassword(req, res) {
  const userId = req.user.id;

  const verifiedResult = changePasswordSchema.safeParse( req.body );

  if (!verifiedResult.success) {
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation errors:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: fieldErrors,
    });
  }

  const { oldPassword, newPassword } = verifiedResult.data;

  const result = await db.query("SELECT password FROM users WHERE id = $1", [
    userId,
  ]);

  if (result.rows.length === 0) {
    console.log("User not found");
    return res.status(404).json({
      success: false,
      message: "User not found",
      errors: { root: "User not found" },
    });
  }

  const storedHash = result.rows[0].password;

  const match = await bcrypt.compare(oldPassword, storedHash);

  if (!match) {
    console.log("Incorrect old password");
    return res.status(403).json({
      success: false,
      message: "Incorrect old password",
      errors: { oldPassword: "Incorrect old password" },
    });
  }

  const newHash = await bcrypt.hash(newPassword, saltRounds);

  await db.query("UPDATE users SET password = $1 WHERE id = $2", [
    newHash,
    userId,
  ]);

  return res.json({
    success: true,
    message: "Password updated successfully",
  });
}

export async function updateEmail(req, res) {
  const userId = req.user.id;

  const verifiedResult = changeEmailSchema.safeParse({
    newEmail: req.body.newEmail?.toLowerCase(),
    password: req.body.password,
  });

  if (!verifiedResult.success) { 
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation errors:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: fieldErrors,
    });
  }

  const { newEmail, password } = verifiedResult.data;

  const result = await db.query("SELECT password FROM users WHERE id = $1", [
    userId,
  ]);

  if (result.rows.length === 0) {
    console.log("User not found");
    return res.status(404).json({
      success: false,
      message: "User not found",
      errors: { root: "User not found" },
    });
  }

  const storedHash = result.rows[0].password;
  const match = await bcrypt.compare(password, storedHash);

  if (!match) {
    console.log("Incorrect old password");
    return res.status(403).json({
      success: false,
      message: "Incorrect old password",
      errors: { password: "Incorrect old password" },
    });
  }

  await db.query("UPDATE users SET email = $1 WHERE id = $2", [
    newEmail,
    userId,
  ]);

  const newToken = generateToken({ id: userId, email: newEmail });
  res.cookie("token", newToken, {
    ...jwtCookieOptions,
    maxAge: JWT_MAX_AGE_MS,
  });

  return res.json({
    success: true,
    message: "Email updated successfully",
  });
}
