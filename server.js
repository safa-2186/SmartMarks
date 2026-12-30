import "dotenv/config";
import express from "express";
import cors from "cors";
import bookmarkRoutes from "./routes/bookmarkRoutes.js"; // partner's routes

const app = express();

app.use(express.json({ limit: "1mb" }));  // read data sent by the page
app.use(cors());
app.use(express.static("frontend-html")); // show our page

app.use("/api/bookmarks", bookmarkRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Open http://localhost:${PORT}`);
});