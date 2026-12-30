import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();


// Middlewares 

app.use(express.json());
app.use(cors());

// Test route

app.get('/', (req, res) => {
    res.send('SmartMarks API');
});


const PORT = process.env.PORT || 5000;


// Start the server

app.listen(PORT, () => {
    console.log(`SmartMarks server running on port ${PORT}`);
});