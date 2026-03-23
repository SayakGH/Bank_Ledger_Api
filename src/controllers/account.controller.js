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
