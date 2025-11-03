const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// public list + search
router.get("/", bookController.listBooks);
router.get("/:id", bookController.getBook);

// admin routes
router.post(
  "/",
  authMiddleware,
  allowRoles("admin"),
  bookController.createBook
);
router.put(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  bookController.updateBook
);
router.delete(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  bookController.deleteBook
);

module.exports = router;
