const express = require("express");
const router = express.Router();
const loanController = require("../controllers/loanController");
const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

router.post("/borrow", authMiddleware, loanController.borrow);
router.post("/return/:id", authMiddleware, loanController.returnBook);
router.get("/me", authMiddleware, loanController.myLoans);

// admin view all loans & overdue report
router.get("/", authMiddleware, allowRoles("admin"), loanController.allLoans);

module.exports = router;
