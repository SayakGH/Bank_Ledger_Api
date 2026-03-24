/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: Account management and balance operations
 */

const express = require("express");
const { auth } = require("../middleware/auth.middleware");
const {
  createAccount,
  accountBalance,
  getUserAccountsWithBalance,
} = require("../controllers/account.controller");

const router = express.Router();

/**
 * @swagger
 * /api/v1/accounts:
 *   post:
 *     summary: Create a new account
 *     description: Creates a new account for the authenticated user
 *     tags: [Accounts]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Account created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Account created successfully
 *                 account:
 *                   $ref: '#/components/schemas/Account'
 *       401:
 *         description: Unauthorized - token missing or invalid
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
router.post("/", auth, createAccount);

/**
 * @swagger
 * /api/v1/accounts/balance/{id}:
 *   get:
 *     summary: Get account balance
 *     description: Retrieves the current balance of a specific account. User can only access their own account balance.
 *     tags: [Accounts]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Account ID
 *         example: 60d0fe4f53112365605355d6
 *     responses:
 *       200:
 *         description: Account balance retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 balance:
 *                   type: number
 *                   example: 5000.50
 *       403:
 *         description: Forbidden - user does not own this account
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
router.get("/balance/:id", auth, accountBalance);

/**
 * @swagger
 * /api/v1/accounts/my-accounts:
 *   get:
 *     summary: Get user's accounts with balances
 *     description: Retrieves all active and frozen accounts for the authenticated user with their current balances
 *     tags: [Accounts]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of accounts with balances retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 accounts:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/Account'
 *                       - type: object
 *                         properties:
 *                           balance:
 *                             type: number
 *                             example: 5000.50
 *       401:
 *         description: Unauthorized - token missing or invalid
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
router.get("/my-accounts", auth, getUserAccountsWithBalance);

module.exports = router;
