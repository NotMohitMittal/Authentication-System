require("dotenv").config();
const server = require("./src/app");
const connectDB = require("./src/DB/db");

connectDB();  // Database connection

server.listen(process.env.SERVER_PORT, () => {
  console.log("SERVER RUNNING");
})