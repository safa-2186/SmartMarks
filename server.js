import "dotenv/config";
import express from "express";
import bookmarkRoutes from "./routes/bookmarkRoutes.js"; // partner's routes
import aiRoutes from "./routes/aiRoutes.js";             // summary and quiz

const app = express();

app.use(express.json({ limit: "1mb" }));  // read data sent by the page
app.use(express.static("frontend-html")); // show our page

app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api", aiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Open http://localhost:${PORT}`);
});