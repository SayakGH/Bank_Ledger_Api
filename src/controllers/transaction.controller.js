const transactionModel = require("../models/transaction.model");
const accountModel = require("../models/account.model");
const mongoose = require("mongoose");
const emailService = require("../services/email.service");
const ledgerModel = require("../models/ledger.model");

const crypto = require("crypto");

const processTransaction = async ({
  fromAccount,
  toAccount,
  amount,
  idempotencyKey,
}) => {
  let session;

  try {
    const fromUserAccount = await accountModel.findById(fromAccount);
    const toUserAccount = await accountModel.findById(toAccount);

    if (!fromUserAccount || !toUserAccount) {
      throw new Error("One or both accounts not found");
    }

    if (
      fromUserAccount.status !== "ACTIVE" ||
      toUserAccount.status !== "ACTIVE"
    ) {
      throw new Error("Both accounts must be active");
    }

    // Idempotency check
    const existing = await transactionModel.findOne({ idempotencyKey });

    if (existing) {
      return existing;
    }

    // Balance check
    const balance = await fromUserAccount.getbalance();

    const systemAccountId = process.env.SYSTEM_ACCOUNT_ID;

    // Only check balance if NOT system account
    if (fromAccount.toString() !== systemAccountId) {
      const balance = await fromUserAccount.getbalance();

      if (balance < amount) {
        throw new Error("Insufficient balance");
      }
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const [transaction] = await transactionModel.create(
      [
        {
          fromAccount,
          toAccount,
          amount,
          idempotencyKey,
          status: "PENDING",
        },
      ],
      { session },
    );

    // DEBIT
    await ledgerModel.create(
      [
        {
          account: fromAccount,
          type: "DEBIT",
          amount,
          transaction: transaction._id,
        },
      ],
      { session },
    );

    // CREDIT
    await ledgerModel.create(
      [
        {
          account: toAccount,
          type: "CREDIT",
          amount,
          transaction: transaction._id,
        },
      ],
      { session },
    );

    transaction.status = "COMPLETED";
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    return transaction;
  } catch (err) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    throw err;
  }
};

exports.createTransaction = async (req, res) => {
  try {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const transaction = await processTransaction({
      fromAccount,
      toAccount,
      amount,
      idempotencyKey,
    });

    await emailService.sendTransactionEmail(
      req.user.email,
      amount,
      fromAccount,
      toAccount,
    );

    res.status(201).json({
      message: "Transaction successful",
      transaction,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.depositMoney = async (req, res) => {
  try {
    const { toAccount, amount, idempotencyKey } = req.body;

    const transaction = await processTransaction({
      fromAccount: process.env.SYSTEM_ACCOUNT_ID,
      toAccount,
      amount,
      idempotencyKey,
    });

    await emailService.sendTransactionEmail(
      req.user.email,
      amount,
      null,
      toAccount,
    );

    res.status(201).json({
      message: "Deposit successful",
      transaction,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.withdrawMoney = async (req, res) => {
  try {
    const { fromAccount, amount, idempotencyKey } = req.body;

    const transaction = await processTransaction({
      fromAccount,
      toAccount: process.env.SYSTEM_ACCOUNT_ID,
      amount,
      idempotencyKey,
    });

    await emailService.sendTransactionEmail(
      req.user.email,
      amount,
      fromAccount,
      null,
    );

    res.status(201).json({
      message: "Withdrawal successful",
      transaction,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.generateIdempotencyKey = (req, res) => {
  try {
    const key = crypto.randomBytes(32).toString("hex");

    res.status(200).json({
      idempotencyKey: key,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error generating idempotency key",
      error: err.message,
    });
  }
};
