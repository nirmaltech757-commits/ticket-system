import jwt from "jsonwebtoken";
export const generateToken = (id: string) =>
  jwt.sign(
    { id },
    process.env.JWT_SECRET as string,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" } as jwt.SignOptions,
  );
