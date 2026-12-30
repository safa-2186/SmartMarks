import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bookmarkRoutes from "./routes/bookmarkRoutes.js";

dotenv.config();

const app = express();


// Middlewares 

app.use(express.json());
app.use(cors());

// Test route

app.get('/', (req, res) => {
    res.send('SmartMarks API');
});

app.use("/api/bookmarks", bookmarkRoutes);


const PORT = process.env.PORT;


// Start the server

app.listen(PORT, () => {
    console.log(`SmartMarks server running on port ${PORT}`);
});



