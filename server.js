
import "dotenv/config";               // reads the .env file
import express from "express";        // creates the server
import pg from "pg";                  // talks to PostgreSQL
import * as cheerio from "cheerio";   // reads text from a web page
import { lookup } from "node:dns/promises"; // finds the IP address of a website
import { BlockList } from "node:net";       // a list of forbidden addresses


const app = express();
const database = new pg.Pool({ connectionString: process.env.DATABASE_URL });  // one shared connection to the database, address comes from .env

app.use(express.json({ limit: "1mb" }));      // understand the data the page sends
app.use(express.static("frontend-html"));  // show our page

// create the table the first time
await database.query(
  "CREATE TABLE IF NOT EXISTS bookmarks (id SERIAL PRIMARY KEY, title TEXT, url TEXT, content TEXT)"  // SERIAL = the id counts up by itself
);

// ===== 3. Read a web page =====

// private addresses: nobody should make our server visit these
const privateAddresses = new BlockList();
privateAddresses.addSubnet("127.0.0.0", 8);    // this computer
privateAddresses.addSubnet("10.0.0.0", 8);     // local networks
privateAddresses.addSubnet("172.16.0.0", 12);
privateAddresses.addSubnet("192.168.0.0", 16);
privateAddresses.addSubnet("169.254.0.0", 16);
privateAddresses.addSubnet("0.0.0.0", 8);

async function readPage(url) {
  const website = new URL(url).hostname;  // keep only the site name, like "react.dev"
  const result = await lookup(website, { family: 4 });  // get its IP address (4 = the normal kind)

  if (privateAddresses.check(result.address)) {  // is it one of our private ones? then stop
    throw new Error("This address is not allowed");
  }

  // redirect "error" = don't follow a link that jumps somewhere else
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10000) });  // download it, give up after 10 seconds
  if (!response.ok) {
    throw new Error("Page not found");
  }

  const html = await response.text();
  const page = cheerio.load(html);  // now we can search inside the HTML
  page("script, style, nav, footer").remove(); // remove what we don't need
  return page("body").text().trim();  // only the words, without the tags
}

// ===== 4. Ask the AI =====
async function askAI(instruction, text, format) {
  const shortText = text.slice(0, 6000); // a small model can't read very long text  // keep the first 6000 characters

  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    body: JSON.stringify({  // turn our object into text so it can be sent
      model: "phi3",
      prompt: instruction + "\n\n" + shortText,
      format: format,
      stream: false, // send the whole answer at once
    }),
  });

  if (!response.ok) {
    throw new Error("Ollama is not answering");
  }

  const data = await response.json();
  return data.response;  // the text phi3 wrote
}

// get the saved text of one bookmark
async function getText(id) {
  const result = await database.query("SELECT content FROM bookmarks WHERE id = $1", [id]);
  return result.rows[0].content;  // rows[0] = the first row found
}

// ===== 5. Routes =====
// req = what the page sends us, res = what we answer

// show all bookmarks
app.get("/bookmarks", async (req, res) => {
  const result = await database.query("SELECT id, title, url FROM bookmarks ORDER BY id DESC");
  res.json(result.rows);
});

// save a bookmark
app.post("/bookmarks", async (req, res) => {
  const title = req.body.title;
  const url = req.body.url;
  let content = req.body.content;  // "let" because we may change it below

  // only real web links
  if (!url.startsWith("http://") && !url.startsWith("https://")) {  // must start with http:// or https://
    return res.status(400).json({ error: "Bad link" });
  }

  try {
    // nothing pasted? then read the page ourselves
    if (!content) {
      content = await readPage(url);
    }
    if (!content) {
      return res.status(400).json({ error: "No text found" });
    }

    // $1 $2 $3 keep the data separate from the SQL (no SQL injection)
    await database.query(
      "INSERT INTO bookmarks (title, url, content) VALUES ($1, $2, $3)",
      [title, url, content]
    );
    res.json({ message: "Saved" });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ error: "Couldn't read the page. Paste the text." });
  }
});

// delete a bookmark
app.delete("/bookmarks/:id", async (req, res) => {  // :id is a blank, filled by the number in the address
  await database.query("DELETE FROM bookmarks WHERE id = $1", [req.params.id]);
  res.json({ message: "Deleted" });
});

// summary
app.get("/summary/:id", async (req, res) => {
  try {
    const text = await getText(req.params.id);
    const summary = await askAI("Summarize this text in 3 short points:", text);
    res.json({ summary: summary });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Couldn't make the summary" });
  }
});

// quiz
app.get("/quiz/:id", async (req, res) => {
  try {
    const text = await getText(req.params.id);
    const instruction =
      'Write 5 questions about this text. Reply in JSON like this: {"questions":[{"question":"","options":["","","",""],"answer":0}]}. "answer" is the position of the right option, starting at 0.';
    const reply = await askAI(instruction, text, "json");
    res.json(JSON.parse(reply)); // turn the AI's text into an object
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Couldn't make the quiz" });
  }
});


app.listen(5000, () => {
  console.log("Open http://localhost:5000");
});
