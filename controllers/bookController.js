const Book = require("../models/Book");
const mongoose = require("mongoose");

exports.createBook = async (req, res) => {
  try {
    const { title, author, isbn, category, copiesTotal, description } =
      req.body;
    const book = new Book({
      title,
      author,
      isbn,
      category,
      copiesTotal: copiesTotal || 1,
      copiesAvailable: copiesTotal || 1,
      description,
    });
    await book.save();
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    const updates = req.body;
    // If copiesTotal is changed, adjust copiesAvailable accordingly (simple policy)
    if (typeof updates.copiesTotal !== "undefined") {
      const diff = updates.copiesTotal - book.copiesTotal;
      book.copiesAvailable = Math.max(0, book.copiesAvailable + diff);
      book.copiesTotal = updates.copiesTotal;
      delete updates.copiesTotal;
    }
    Object.assign(book, updates);
    await book.save();
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// List & search with filters (special function)
exports.listBooks = async (req, res) => {
  try {
    // Support query params: q, author, category, available
    const { q, author, category, available, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (q) {
      const regex = new RegExp(q, "i");
      filter.$or = [
        { title: regex },
        { author: regex },
        { isbn: regex },
        { description: regex },
      ];
    }
    if (author) filter.author = new RegExp(author, "i");
    if (category) filter.category = category;
    if (available === "true") filter.copiesAvailable = { $gt: 0 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .skip(skip)
      .limit(Number(limit))
      .sort({ title: 1 });
    res.json({ total, page: Number(page), limit: Number(limit), books });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
