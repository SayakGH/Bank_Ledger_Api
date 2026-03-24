const { mongoose } = require("mongoose");
const type = require("mongoose/lib/schema/operators/type");

const transeactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: [
        true,
        "From account reference is required for creating transaction",
      ],
      index: true,
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: [
        true,
        "To account reference is required for creating transaction",
      ],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "COMPLETED", "FAILED", "RESERVED"],
        message: "Invalid status value",
      },
      default: "PENDING",
    },
    amount: {
      type: Number,
      required: [true, "Amount is required for creating transaction"],
      min: [0.01, "Amount must be at least 0.01"],
    },
    idempotencyKey: {
      type: String,
      required: [true, "Idempotency key is required for creating transaction"],
      unique: [
        true,
        "Idempotency key already exists, please use a different idempotency key",
      ],
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

const transactionModel = mongoose.model("Transaction", transeactionSchema);

module.exports = transactionModel;
