import crypto from "node:crypto";

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const passHash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return { salt, passHash };
}

export function verifyPassword(pw, salt, passHash) {
  const h = crypto.scryptSync(pw, salt, 64);
  const ref = Buffer.from(passHash, "hex");
  return ref.length === h.length && crypto.timingSafeEqual(h, ref);
}

// Run scrypt even for unknown usernames so response time doesn't reveal which usernames exist.
export function dummyVerify(pw) {
  crypto.scryptSync(pw, "0".repeat(32), 64);
  return false;
}

export const newId = () => crypto.randomUUID();
