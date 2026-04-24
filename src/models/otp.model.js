const mongoose = require("mongoose");

const otpSchema = mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const otpModel = mongoose.model("OTP_LIST", otpSchema);

module.exports = otpModel;  
