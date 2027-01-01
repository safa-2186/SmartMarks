import express from "express";
import prisma from "../prisma.js";
import { hidePassword, checkPassword, signIn, sessionCode, needUser } from "../auth.js";
import { demoBookmarks } from "../demoData.js";

const router = express.Router();

// create an account
router.post("/signup", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!name || !email.includes("@") || password.length < 8) {
    return res.status(400).json({ error: "Write your name, your email and a password of 8 characters or more" });
  }
  if (await prisma.user.findUnique({ where: { email } })) {
    return res.status(409).json({ error: "This email already has an account" }); // 409 = already exists
  }
  const user = await prisma.user.create({ data: { name, email, password: hidePassword(password) } });
  await signIn(res, user.id);
  res.status(201).json({ name });
});

// sign in
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // same message for both mistakes, so nobody can guess who has an account
  if (!user || !checkPassword(String(req.body.password || ""), user.password)) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  await signIn(res, user.id);
  res.json({ name: user.name });
});

// demo account: we delete it and make it again, so it always starts fresh
router.post("/demo", async (req, res) => {
  const email = "demo@smartmarks.app";
  await prisma.user.deleteMany({ where: { email } });
  const user = await prisma.user.create({
    data: {
      name: "Maya Lin",
      email,
      password: hidePassword(String(Math.random())), // nobody signs in with it
      bookmarks: { create: demoBookmarks },
    },
  });
  await signIn(res, user.id);
  res.json({ name: user.name });
});

// sign out: forget this browser
router.post("/logout", async (req, res) => {
  await prisma.session.deleteMany({ where: { id: sessionCode(req) } });
  res.clearCookie("session");
  res.json({ message: "Signed out" });
});

// who am I?
router.get("/me", needUser, (req, res) => {
  const { name, email, quizCount } = req.user; // never the password
  res.json({ name, email, quizCount });
});

// change my profile
router.patch("/me", needUser, async (req, res) => {
  const name = String(req.body.name || "").trim() || req.user.name;
  const quizCount = Math.min(Math.max(parseInt(req.body.quizCount) || 5, 1), 10); // between 1 and 10
  await prisma.user.update({ where: { id: req.user.id }, data: { name, quizCount } });
  res.json({ name, quizCount });
});

export default router;