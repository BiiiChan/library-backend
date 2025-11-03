require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const bookRoutes = require("./routes/books");
const loanRoutes = require("./routes/loans");

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// connect DB
connectDB(process.env.MONGO_URI || "mongodb://localhost:27017/librarydb");

// routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/loans", loanRoutes);

// health
app.get("/", (req, res) => res.send("Library API is running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
