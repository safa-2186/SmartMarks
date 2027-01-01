// auth.js: passwords and "who is signed in?"
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto"; // comes with Node
import prisma from "./prisma.js";

// scramble a password. The salt makes two equal passwords look different
export function hidePassword(password) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}

// scramble what the person typed the same way, then compare
export function checkPassword(password, saved) {
  const [salt, hash] = saved.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}

// remember this browser: a random code in the database and in a cookie
export async function signIn(res, userId) {
  const id = randomBytes(32).toString("hex");
  await prisma.session.create({ data: { id, userId } });
  res.cookie("session", id, {
    httpOnly: true,   // the page's JavaScript can't read it
    sameSite: "lax",  // other websites can't use it
    maxAge: 7 * 24 * 60 * 60 * 1000, // one week
  });
}

// find the session code in the cookies the browser sent
export function sessionCode(req) {
  const match = (req.headers.cookie || "").match(/(?:^|;\s*)session=(\w+)/);
  return match ? match[1] : "";
}

// runs before the private routes: no session, no entry
export async function needUser(req, res, next) {
  const session = await prisma.session.findUnique({
    where: { id: sessionCode(req) },
    include: { user: true },
  });
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  if (!session || session.createdAt.getTime() < weekAgo) {
    return res.status(401).json({ error: "Please sign in" }); // 401 = we don't know you
  }
  req.user = session.user; // the routes can now use req.user
  next(); // go on to the route
}