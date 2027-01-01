import express from "express";
import prisma from "../prisma.js"; // our link to the database
import { makeSummary, makeCards, makeQuiz } from "../ai.js";

const router = express.Router(); // a small group of routes, plugged into server.js

// the three routes do the same thing:

// 1. find the bookmark  2. already written? send it  3. if not, ask the AI and save it
async function writeOnce(req, res, field, askAI) {
  const bookmark = await prisma.bookmark.findFirst({
    where: { id: Number(req.params.id) || 0, userId: req.user.id },
  });
  if (!bookmark || !bookmark.content) {
    return res.status(404).json({ error: "This page is not in your list" });
  }

  // a saved quiz is only good if it has the number of questions we want
  const wrongSize = field === "quiz" && bookmark.quiz?.length !== req.user.quizCount;

  if (!bookmark[field] || wrongSize) {
    try {
      bookmark[field] = await askAI(bookmark.content);
    } catch (error) {
      console.log(error);
      // our own messages are clear. The others are for programmers, so we replace them
      const clear = error.constructor === Error;
      return res.status(502).json({ error: clear ? error.message : "The AI didn't answer. Try again." });
    }
    await prisma.bookmark.update({ where: { id: bookmark.id }, data: { [field]: bookmark[field] } });
  }
  res.json(bookmark[field]);
}

router.post("/summary/:id", (req, res) => writeOnce(req, res, "summary", makeSummary));
router.post("/cards/:id", (req, res) => writeOnce(req, res, "cards", makeCards));
router.post("/quiz/:id", (req, res) => writeOnce(req, res, "quiz", (text) => makeQuiz(text, req.user.quizCount)));

export default router;








