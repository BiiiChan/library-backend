const Loan = require("../models/Loan");
const Book = require("../models/Book");
const mongoose = require("mongoose");

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Borrow book
exports.borrow = async (req, res) => {
  try {
    const { bookId, days = 14 } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    if (book.copiesAvailable <= 0)
      return res.status(400).json({ message: "No copies available" });

    // Simple rule: user can borrow multiple books; business rules can be added
    const dueDate = new Date(Date.now() + days * MS_PER_DAY);
    const loan = new Loan({ user: req.user._id, book: book._id, dueDate });
    await loan.save();

    book.copiesAvailable -= 1;
    await book.save();

    res.json(loan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Return book
exports.returnBook = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id).populate("book");
    if (!loan) return res.status(404).json({ message: "Loan not found" });
    if (loan.returnedAt)
      return res.status(400).json({ message: "Already returned" });

    loan.returnedAt = new Date();
    loan.status = "returned";
    await loan.save();

    const book = await Book.findById(loan.book._id);
    book.copiesAvailable = Math.min(book.copiesTotal, book.copiesAvailable + 1);
    await book.save();

    res.json(loan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// List user's loans (user special function)
exports.myLoans = async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user._id })
      .populate("book")
      .sort({ borrowedAt: -1 });
    res.json(loans);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: list all loans & overdue report (special function)
exports.allLoans = async (req, res) => {
  try {
    const { overdueOnly } = req.query;
    const filter = {};
    if (overdueOnly === "true") {
      filter.status = "borrowed";
      filter.dueDate = { $lt: new Date() };
    }
    const loans = await Loan.find(filter)
      .populate("book user")
      .sort({ borrowedAt: -1 });
    // compute overdue days if any
    const data = loans.map((l) => {
      const overdueDays =
        l.status === "borrowed" && l.dueDate < new Date()
          ? Math.floor((Date.now() - l.dueDate.getTime()) / MS_PER_DAY)
          : 0;
      return { ...l.toObject(), overdueDays };
    });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
