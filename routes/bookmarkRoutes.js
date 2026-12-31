import express from "express";
import prisma from "../prisma.js";
import readPage from "../readPage.js";

const router = express.Router();

// GET all bookmarks
router.get("/", async (req, res) => {
    try {
        const bookmarks = await prisma.bookmark.findMany();
        res.json(bookmarks);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to fetch bookmarks"
        });
    }
});

// POST a new bookmark
router.post("/", async (req, res) => {
    try {
        const { title, url, description } = req.body;
        let { content } = req.body;

        if (!title || !url) {
            return res.status(400).json({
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

        const bookmark = await prisma.bookmark.create({
            data: { title, url, description, content }
        });

        res.status(201).json(bookmark);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Couldn't save. Paste the text."
        });
    }
});


// GET a bookmark by ID
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const bookmark = await prisma.bookmark.findUnique({
            where: { id }
        });

        if (!bookmark) {
            return res.status(404).json({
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
router.patch("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { title, url, description } = req.body;

        const bookmark = await prisma.bookmark.update({
            where: { id },
            data: {
                title,
                url,
                description
            }
        });

        res.json(bookmark);

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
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

        await prisma.bookmark.delete({
            where: { id }
        });

        res.json({
            message: "Bookmark deleted successfully"
        });

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Bookmark not found"
            });
        }

        res.status(500).json({
            error: "Failed to delete bookmark"
        });
    }
});

export default router;