import express from "express";
import prisma from "../prisma.js"; // our link to the database
import readPage from "../readPage.js"; // gets the text from a web page

const router = express.Router(); // a small group of routes, plugged into server.js

// GET all bookmarks
router.get("/", async (req, res) => { // "/" here means /api/bookmarks
    try {
        const bookmarks = await prisma.bookmark.findMany(); // give me every row
        res.json(bookmarks);
    } catch (error) {
        console.error(error); // show the real problem in the terminal
        res.status(500).json({ // 500 = something broke on our side
            error: "Failed to fetch bookmarks"
        });
    }
});

// POST a new bookmark
router.post("/", async (req, res) => {
    try {
        const { title, url, description } = req.body; // what the page sent us
        let { content } = req.body; // "let" because we may fill it in below

        if (!title || !url) {
            return res.status(400).json({ // 400 = the user sent something wrong
                error: "Title and URL are required"
            });
        }

        if (!/^https?:\/\//i.test(url)) { // the link must start with http:// or https://
            return res.status(400).json({ error: "Bad link" });
        }

        // nothing pasted? read the page ourselves
        if (!content) {
            content = await readPage(url);
        }

        const bookmark = await prisma.bookmark.create({ // add a new row
            data: { title, url, description, content }
        });

        res.status(201).json(bookmark); // 201 = created

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Couldn't save. Paste the text."
        });
    }
});


// GET a bookmark by ID
router.get("/:id", async (req, res) => { // :id is a blank, like /3
    try {
        const id = Number(req.params.id); // the address gives text, we need a number

        const bookmark = await prisma.bookmark.findUnique({
            where: { id } // the row with this id
        });

        if (!bookmark) {
            return res.status(404).json({ // 404 = not found
                error: "Bookmark not found"
            });
        }

        res.json(bookmark);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to fetch bookmark"
        });
    }
});


// UPDATE a bookmark
router.patch("/:id", async (req, res) => { // patch = change part of it
    try {
        const id = Number(req.params.id);
        const { title, url, description } = req.body;

        const bookmark = await prisma.bookmark.update({
            where: { id }, // which one
            data: { // what to change
                title,
                url,
                description
            }
        });

        res.json(bookmark);

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") { // Prisma's code for "that row doesn't exist"
            return res.status(404).json({
                error: "Bookmark not found"
            });
        }

        res.status(500).json({
            error: "Failed to update bookmark"
        });
    }
});


// DELETE a bookmark
router.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        await prisma.bookmark.delete({ // remove that row
            where: { id }
        });

        res.json({
            message: "Bookmark deleted successfully"
        });

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") { // already gone, or never existed
            return res.status(404).json({
                error: "Bookmark not found"
            });
        }

        res.status(500).json({
            error: "Failed to delete bookmark"
        });
    }
});

export default router; // so server.js can use these routes