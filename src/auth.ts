import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const SECRET_KEY = process.env.JWT_SECRET || "supersecretkey";

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  roles: string[];
}

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

export function generateToken(user: User) {
  return jwt.sign(
    { id: user.id, username: user.username, roles: user.roles },
    SECRET_KEY,
    { expiresIn: "1h" }
  );
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET_KEY);
}
