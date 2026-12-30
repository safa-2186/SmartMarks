// summary and quiz routes
import express from "express";
import prisma from "../prisma.js";
import { makeSummary, makeQuiz } from "../ai.js";

const router = express.Router();

// find the saved text of one bookmark
async function getText(id) {
  const bookmark = await prisma.bookmark.findUnique({ where: { id: Number(id) } });
  if (!bookmark || !bookmark.content) {
    throw new Error("No text saved for this bookmark");
  }
  return bookmark.content;
}

router.get("/summary/:id", async (req, res) => {
  try {
    const text = await getText(req.params.id);
    res.json({ summary: await makeSummary(text) });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Couldn't make the summary" });
  }
});

router.get("/quiz/:id", async (req, res) => {
  try {
    const text = await getText(req.params.id);
    // between 1 and 10 questions, 5 if nothing is given
    const count = Math.min(Math.max(parseInt(req.query.count) || 5, 1), 10);
    res.json(await makeQuiz(text, count));
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Couldn't make the quiz" });
  }
});

export default router;