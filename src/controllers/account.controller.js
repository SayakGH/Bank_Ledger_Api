const accountModel = require("../models/account.model");

exports.createAccount = async (req, res) => {
  try {
    const user = req.user;
    const account = await accountModel.create({
      user: user._id,
    });
    res.status(201).json({ message: "Account created successfully", account });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating account", error: err.message });
  }
};

exports.accountBalance = async (req, res) => {
  try {
    const accountId = req.params.id;
    const account = await accountModel.findById(accountId);
    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }
    if (account.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const balance = await account.getbalance();
    res.status(200).json({ balance });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching account balance", error: err.message });
  }
};

exports.getUserAccountsWithBalance = async (req, res) => {
  try {
    const user = req.user;

    const accounts = await accountModel
      .find({
        user: user._id,
        status: { $ne: "CLOSED" },
      })
      .sort({ createdAt: -1 });

    const result = await Promise.all(
      accounts.map(async (acc) => {
        const balance = await acc.getbalance();
        return {
          ...acc.toObject(),
          balance,
        };
      }),
    );

    res.status(200).json({
      count: result.length,
      accounts: result,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching accounts with balance",
      error: err.message,
    });
  }
};
