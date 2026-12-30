# SmartMarks AI

A small web app that helps students keep their learning links and actually learn from them.

We often save a tutorial and forget about it. With SmartMarks you save the page, then ask a local AI for a summary or a quiz.

## What you can do

- Save a website with its title and link (you can also paste the text yourself)
- See your saved resources and remove them
- Get a short summary of a resource
- Take a quiz with 1 to 10 questions
  - right answers turn green, wrong ones turn red
  - go back to previous questions
  - see your score and what to review

## What we used

| Part | Tools |
|---|---|
| Frontend | HTML, Tailwind CSS, JavaScript |
| Backend | Node.js, Express |
| Database | PostgreSQL with Prisma |
| Reading web pages | Cheerio |
| AI | Phi-3, running locally with Ollama |

## How it works

1. You save a link. The server reads the text of the page (or takes the text you pasted).
2. The text is stored in the database.
3. When you ask for a summary or a quiz, the server sends that text to Phi-3.
4. The answer comes back and shows on the page.

## Project files

```
server.js                  starts the server
routes/bookmarkRoutes.js   save, list, update and delete
routes/aiRoutes.js         summary and quiz
ai.js                      talks to Phi-3
readPage.js                reads the text of a web page
prisma/                    database model and migrations
frontend-html/             the page (index.html and app.js)
test-ai.js                 quick test for Phi-3
```

## Run it

You need Node.js, PostgreSQL and Ollama.

```bash
ollama pull phi3
npm install
```

Create a `.env` file:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/smartmarks
PORT=5000
```

Then:

```bash
npx prisma migrate dev
npx prisma generate
node server.js
```

Open http://localhost:5000

If `npx prisma` shows nothing, use `node node_modules/prisma/build/index.js` instead.

## Good to know

- Phi-3 is small and runs on your own computer, so it can be slow and sometimes gets answers wrong.
- Pages that need a login (like Gmail) can't be read. Paste the text instead.
- Only the first part of a long page is sent to the AI.

## Ideas for later

- User accounts
- Search and categories
- Keeping quiz scores

## Team

- **Laila**: frontend and the Phi-3 setup
- **Safa**: backend and database
