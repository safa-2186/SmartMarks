# SmartMarks

A web app that helps students remember what they save.

You save a web page, and the AI turns it into a summary, flipcards and a quiz.

## What you can do

- Create an account, or use the demo account
- Save a page with its link (or paste the text yourself), or summarize it right away
- Read a normal or a simple summary, and write your own notes
- Study with flipcards
- Take a quiz with 1 to 10 questions and see your score
- Search your pages, and remove one with its bookmark icon
- Use dark mode

## What we used

| Part | Tools |
|---|---|
| Frontend | HTML, CSS, Tailwind, JavaScript |
| Icons | [Uicons by Flaticon](https://www.flaticon.com/uicons) |
| Backend | Node.js, Express |
| Database | PostgreSQL with Prisma |
| Reading web pages | Cheerio |
| AI | Google Gemini, with an API key |

## How it works

1. You save a link. The server reads the text of the page and keeps it in the database.
2. When you open a summary, the cards or the quiz, the server looks in the database first.
3. If it's not there yet, the server sends the text to Gemini, then saves the answer.

## Project files

```
server.js                 starts the server
auth.js                   passwords and "who is signed in?"
ai.js                     talks to Gemini
readPage.js               reads the text of a web page
demoData.js               the pages of the demo account
test-ai.js                quick test for the Gemini key
routes/authRoutes.js      sign up, sign in, profile
routes/bookmarkRoutes.js  save, list, change and delete
routes/aiRoutes.js        summary, flipcards and quiz
prisma/                   database model and migrations

frontend-html/            each page has one .html file and one .js file
  login, index (dashboard), resources, summary, cards, quiz, profile
  common.js               what every page needs (menu, requests, dark mode)
  style.css               colors and buttons
```

## Run it

You need Node.js and PostgreSQL.

1. Copy `.env.example`, name the copy `.env`, and fill it in. You can make a Gemini key at https://aistudio.google.com/apikey
2. Then:

```bash
npm install
npx prisma migrate deploy
npx prisma generate
npm test
npm start
```

`npm test` checks the Gemini key. Open http://localhost:5000

If `npx prisma` shows nothing, use `node node_modules/prisma/build/index.js` instead.

## Good to know

- The Gemini key stays in `.env`, and `.env` never goes to GitHub.
- Passwords are scrambled. We never save the real one.
- Each person only sees their own pages.
- The AI can make mistakes. Check important facts on the original page.
- Pages that need a login can't be read. Paste the text instead.
- The demo account starts from zero each time someone opens it.
- Pages saved before we had accounts stay in the database, but they don't show.

## Team

- **Laila**: frontend and AI
- **Safa**: backend and database
