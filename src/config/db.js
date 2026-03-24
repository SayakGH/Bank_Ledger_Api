const mongoose = require("mongoose");
const accountModel = require("../models/account.model");
const userModel = require("../models/user.model");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    await ensureSystemUserAndAccount();
  } catch (err) {
    console.error("Error connecting to MongoDB", err);
  }
};

const ensureSystemUserAndAccount = async () => {
  try {
    const SYSTEM_ACCOUNT_ID = process.env.SYSTEM_ACCOUNT_ID;
    const SYSTEM_USER_EMAIL = process.env.SYSTEM_USER_EMAIL;
    const SYSTEM_USER_PASSWORD = process.env.SYSTEM_USER_PASSWORD;

    // ✅ 1. System User
    let systemUser = await userModel.findOne({ email: SYSTEM_USER_EMAIL });

    if (!systemUser) {
      systemUser = await userModel.create({
        email: SYSTEM_USER_EMAIL,
        name: "System Account",
        password: SYSTEM_USER_PASSWORD,
        systemUser: true,
      });

      console.log("✅ System user created");
    } else {
      console.log("ℹ️ System user already exists");
    }

    // ✅ 2. System Account
    const existingAccount = await accountModel.findById(SYSTEM_ACCOUNT_ID);

    if (!existingAccount) {
      await accountModel.create({
        _id: SYSTEM_ACCOUNT_ID,
        user: systemUser._id,
        type: "SYSTEM",
        status: "ACTIVE",
        currency: "INR",
      });

      console.log("✅ System account created");
    } else {
      console.log("ℹ️ System account already exists");
    }
  } catch (err) {
    console.error("❌ Error creating system setup:", err.message);
  }
};

module.exports = connectDB;
