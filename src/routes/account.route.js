const express = require("express");
const { auth } = require("../middleware/auth.middleware");
const { createAccount } = require("../controllers/account.controller");

const router = express.Router();

router.post("/", auth, createAccount);

module.exports = router;
