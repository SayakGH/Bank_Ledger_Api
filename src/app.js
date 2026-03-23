const express = require("express");
const authRouter = require("./routes/auth.route");
const accountRouter = require("./routes/account.route");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/accounts", accountRouter);

module.exports = app;
