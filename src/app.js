const express = require('express');
const  cookieParser = require('cookie-parser');


const app = express();
app.use(express.json());
app.use(cookieParser());

const accountRouter = require('./routes/account.routes');
app.use('/api/account', accountRouter);

const authRouter = require('./routes/auth.routes');
app.use('/api/auth', authRouter);

const transactionRoutes = require('./routes/transaction.routes')
app.use('/api/transactions',transactionRoutes);


module.exports = app;