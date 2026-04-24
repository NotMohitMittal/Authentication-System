const mongoose = require("mongoose")

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGOOSE_URL);
    console.log("DATABASE CONNECTED");
  } catch(error) {
    console.log("DATABASE CONNECTION FAILURE : ", error);
    process.exit(1);  // fail-safe
  }
}

module.exports = connectDB;