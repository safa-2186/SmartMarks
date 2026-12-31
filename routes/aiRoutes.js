import express from "express";
import prisma from "../prisma.js"; // our link to the database
import { makeSummary, makeQuiz } from "../ai.js"; // the two Phi-3 functions

const router = express.Router(); // a small group of routes, plugged into server.js

// find the saved text of one bookmark
async function getText(id) {
  const bookmark = await prisma.bookmark.findUnique({ where: { id: Number(id) } }); // the id arrives as text, so make it a number
  if (!bookmark || !bookmark.content) { // no bookmark, or it has no text
    throw new Error("No text saved for this bookmark");
  }
  return bookmark.content;
}

// someone clicked "Generate summary"
router.get("/summary/:id", async (req, res) => { // :id = which bookmark
  try {
    const text = await getText(req.params.id);
    res.json({ summary: await makeSummary(text) }); // ask Phi-3, send it back to the page
  } catch (error) {
    console.log(error.message); // the real reason, only for us
    res.status(500).json({ error: "Couldn't make the summary" }); // a friendly message for the user
  }
});

// someone clicked "Generate quiz"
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

export default router; // so server.js can use these routes