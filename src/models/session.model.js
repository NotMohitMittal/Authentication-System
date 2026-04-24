const mongoose = require("mongoose");

const sessionSchema = mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "Username is required"],
    },
    refreshTokenHash: {
      type: String,
      required: [true, "RefreshToken is required"],
    },
    ip: {
      type: String,
      required: [true, "IP is required"],
    },
    userAgent: {
      // stores the detail about the client browser like : version, name, etc.
      type: String,
      required: [true, "UserAgent is required"],
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const sessionModel = mongoose.model("sessions", sessionSchema);

module.exports = sessionModel;
