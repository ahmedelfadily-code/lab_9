require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Book = require('./models/Book');

const app = express();
app.use(express.json());

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

app.get('/books', async (req, res) => {
    try {
        res.json(await Book.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/books/:id', async (req, res) => {
    try {
        if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'Book not found' });
        res.json(book);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/books', async (req, res) => {
    try {
        const { title, author, year } = req.body;
        if (!title || !author) {
            return res.status(400).json({ message: 'Title and author are required' });
        }

        // Method 1: Model.create(data)
        const newBook = await Book.create({ title, author, year });

        // Method 2 (use instead of the line above):
        // const newBook = new Book({ title, author, year });
        // await newBook.save();

        res.status(201).json(newBook);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete('/books/:id', async (req, res) => {
    try {
        if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) return res.status(404).json({ message: 'Book not found' });
        res.json({ message: 'Book deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(5000, () => console.log('Server is running on port 5000'));
    })
    .catch(err => console.error('MongoDB connection error:', err));