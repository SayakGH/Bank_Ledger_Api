/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Money transfer and transaction management
 */

const express = require("express");
const { auth } = require("../middleware/auth.middleware");

const {
  createTransaction,
  depositMoney,
  withdrawMoney,
  generateIdempotencyKey,
} = require("../controllers/transaction.controller");

const router = express.Router();

/**
 * @swagger
 * /api/v1/transactions/idempotency-key:
 *   get:
 *     summary: Generate idempotency key
 *     description: Generates a unique idempotency key for transaction requests to prevent duplicate processing
 *     tags: [Transactions]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Idempotency key generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 idempotencyKey:
 *                   type: string
 *                   example: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/idempotency-key", auth, generateIdempotencyKey);

/**
 * @swagger
 * /api/v1/transactions/transfer:
 *   post:
 *     summary: Transfer funds between accounts
 *     description: Transfers a specified amount from one account to another. Both accounts must be active.
 *     tags: [Transactions]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromAccount
 *               - toAccount
 *               - amount
 *               - idempotencyKey
 *             properties:
 *               fromAccount:
 *                 type: string
 *                 description: Source account ID
 *                 example: 60d0fe4f53112365605355d6
 *               toAccount:
 *                 type: string
 *                 description: Destination account ID
 *                 example: 60d0fe4f53112365605355d8
 *               amount:
 *                 type: number
 *                 description: Amount to transfer (must be at least 0.01)
 *                 minimum: 0.01
 *                 example: 1000.00
 *               idempotencyKey:
 *                 type: string
 *                 description: Unique key to ensure idempotent requests
 *                 example: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
 *     responses:
 *       201:
 *         description: Transaction successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Transaction successful
 *                 transaction:
 *                   $ref: '#/components/schemas/Transaction'
 *       400:
 *         description: Bad request - missing required fields or insufficient balance
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - token missing or invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - user does not own the source account
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Account not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/transfer", auth, createTransaction);

/**
 * @swagger
 * /api/v1/transactions/deposit:
 *   post:
 *     summary: Deposit money into account
 *     description: Deposits money from the system account into a user account (credit operation)
 *     tags: [Transactions]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - toAccount
 *               - amount
 *               - idempotencyKey
 *             properties:
 *               toAccount:
 *                 type: string
 *                 description: Destination account ID
 *                 example: 60d0fe4f53112365605355d6
 *               amount:
 *                 type: number
 *                 description: Amount to deposit (must be at least 0.01)
 *                 minimum: 0.01
 *                 example: 5000.00
 *               idempotencyKey:
 *                 type: string
 *                 description: Unique key to ensure idempotent requests
 *                 example: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
 *     responses:
 *       201:
 *         description: Deposit successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Deposit successful
 *                 transaction:
 *                   $ref: '#/components/schemas/Transaction'
 *       400:
 *         description: Bad request - missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - token missing or invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Account not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/deposit", auth, depositMoney);

/**
 * @swagger
 * /api/v1/transactions/withdraw:
 *   post:
 *     summary: Withdraw money from account
 *     description: Withdraws money from a user account to the system account (debit operation)
 *     tags: [Transactions]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromAccount
 *               - amount
 *               - idempotencyKey
 *             properties:
 *               fromAccount:
 *                 type: string
 *                 description: Source account ID
 *                 example: 60d0fe4f53112365605355d6
 *               amount:
 *                 type: number
 *                 description: Amount to withdraw (must be at least 0.01)
 *                 minimum: 0.01
 *                 example: 1000.00
 *               idempotencyKey:
 *                 type: string
 *                 description: Unique key to ensure idempotent requests
 *                 example: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
 *     responses:
 *       201:
 *         description: Withdrawal successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Withdrawal successful
 *                 transaction:
 *                   $ref: '#/components/schemas/Transaction'
 *       400:
 *         description: Bad request - missing required fields or insufficient balance
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - token missing or invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - user does not own the source account
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Account not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/withdraw", auth, withdrawMoney);

module.exports = router;
