const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  user_name: {
    type: String,
    required: [true, "Username is required"],
    unique : [true, "Username already available"]
  },
  email: {
    type: String,
    required: [true, "Email address is required"],
    unique: [true, "Email already available"],
  },
  user_password: {
    type: String,
    required: [true, "Password is required"],
  },
  verified : {
    type : Boolean,
    default : false,
  }
});

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;