const express = require("express");
const userController = require("../controllers/user.controller");

const router = express.Router();

router.post("/register", userController.registerUser);
router.get("/get-user", userController.getUser); 

router.get("/refresh-token", userController.refreshToken);  // to get the new refresh token
router.post("/logout", userController.logOut);

router.get("/verify-otp", userController.verifyingOTP);


module.exports = router;
