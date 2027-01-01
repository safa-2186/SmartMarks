import "dotenv/config";
import express from "express";
import { needUser } from "./auth.js";
import authRoutes from "./routes/authRoutes.js";         // sign up, sign in, profile
import bookmarkRoutes from "./routes/bookmarkRoutes.js"; // save, list, change, delete
import aiRoutes from "./routes/aiRoutes.js";             // summary, flipcards, quiz


const app = express();

app.use(express.json({ limit: "1mb" }));  // read data sent by the page
app.use(express.static("frontend-html")); // show our pages

app.use("/api/auth", authRoutes);
app.use("/api/bookmarks", needUser, bookmarkRoutes); // needUser = only if signed in
app.use("/api/ai", needUser, aiRoutes);


// if something breaks anywhere, we land here
app.use((error, req, res, next) => {
  console.error(error); // the real problem, only for us
  res.status(500).json({ error: "Something went wrong. Try again." });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Open http://localhost:${PORT}`);
});