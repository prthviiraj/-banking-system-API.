const express = require('express');
const cookieParser = require("cookie-parser");


const app = express();


/**
 *  - Routes required for the application
 *      - auth routes
 *      - account routes
 *      - transaction routes
 *      - user routes
 */
const authRouter = require("./routes/auth.routes");
const accountRouter = require("./routes/account.routes")
const transactionRouter = require("./routes/transaction.routes")


/** 
 * - Use Routes
 */
app.use(express.json()) // to parse the incoming request body as JSON
app.use(cookieParser()) // to parse the cookies from the incoming request

app.use("/api/auth",authRouter)
app.use("/api/accounts",accountRouter)
app.use("/api/transactions",transactionRouter)

module.exports = app;