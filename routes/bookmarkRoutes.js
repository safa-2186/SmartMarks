import express from "express";
import prisma from "../prisma.js"; // our link to the database
import readPage from "../readPage.js"; // gets the text from a web page

const router = express.Router(); // a small group of routes, plugged into server.js

// runs before every route with :id. Finds the bookmark and checks that it's mine
router.param("id", async (req, res, next, id) => {
  req.bookmark = await prisma.bookmark.findFirst({
    where: { id: Number(id) || 0, userId: req.user.id },
    omit: { content: true } // the long text stays on the server
  });
  if (!req.bookmark) {
    return res.status(404).json({ error: "This page is not in your list" }); // 404 = not found
  }
  next();
});

// GET all my bookmarks, newest first
router.get("/", async (req, res) => { // "/" here means /api/bookmarks
  res.json(await prisma.bookmark.findMany({
    where: { userId: req.user.id },
    orderBy: { id: "desc" },
    omit: { content: true }
  }));
});

// GET one bookmark
router.get("/:id", (req, res) => res.json(req.bookmark));

// POST a new bookmark
router.post("/", async (req, res) => {
  const url = String(req.body.url || "").trim();
  let title = String(req.body.title || "").trim();
  let content = String(req.body.content || "").trim();

  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) { // the link must start with http:// or https://
    return res.status(400).json({ error: "Paste a full link that starts with https://" }); // 400 = the user sent something wrong
  }

  if (!content) { // nothing pasted? read the page ourselves
    try {
      const page = await readPage(url);
      content = page.text;
      title = title || page.title;
    } catch (error) {
      console.log(url, error.message); // the real reason, only for us
      return res.status(422).json({ error: "We can't read this page. Paste its text in the box." });
    }
  }

  const bookmark = await prisma.bookmark.create({
    data: { url, content, title: title || new URL(url).hostname, userId: req.user.id }
  });
  res.status(201).json({ id: bookmark.id }); // 201 = created
});

// PATCH = change my notes or my quiz score
router.patch("/:id", async (req, res) => {
  const data = {};
  if (typeof req.body.notes === "string") data.notes = req.body.notes;
  if (Number.isInteger(req.body.score)) data.score = Math.min(Math.max(req.body.score, 0), 100);

  await prisma.bookmark.update({ where: { id: req.bookmark.id }, data });
  res.json({ message: "Saved" });
});

// DELETE a bookmark
router.delete("/:id", async (req, res) => {
  await prisma.bookmark.delete({ where: { id: req.bookmark.id } });
  res.json({ message: "Deleted" });
});

export default router; // so server.js can use these routes