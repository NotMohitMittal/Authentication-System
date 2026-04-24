const userModel = require("../models/user.model");
const sessionModel = require("../models/session.model");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail } = require("../services/email.service");
const { generateOTP, get_OTP_HTML } = require("../util/util");
const otpModel = require("../models/otp.model");

const registerUser = async (req, res) => {
  const { user_name, email, user_password } = req.body;

  try {
    const existingUser = await userModel.findOne({
      $or: [{ user_name }, { email }],
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Existing user",
      });
    }

    const hashedPassword = crypto
      .createHash("sha256")
      .update(user_password)
      .digest("hex");

    const user = await userModel.create({
      user_name,
      email,
      user_password: hashedPassword,
    });

    const otp = generateOTP();
    const otpHTML = get_OTP_HTML(otp);

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    await otpModel.create({
      email,
      userId: user._id,
      otpHash,
    });

    await sendEmail(email, "OTP VERIFICATION", `Your OTP is ${otp}`, otpHTML);

    const refreshToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // creating a session

    const session = await sessionModel.create({
      userId: user._id,
      refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    const accessToken = jwt.sign(
      {
        id: user._id,
        sessionId: session._id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      message: "User created successfully",
      userDetail: {
        username: user.user_name,
        userEmail: user.user_email,
        userPassword: user.user_password,
        verifiedStatus: user.verified,
      },
      accessToken, // this is necessary to send the accessToken into the "res" object because it's getting stored into the client memory(RAM)
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Database error",
    });
  }
};

const getUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Token not found",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Token not found",
      });
    }

    /**
     * @throws error in case of @param Invalid @param Expired @param tampered
     */
    const decode = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decode.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User fetched : ",
      user,
    });
  } catch (error) {
    res.status(409).json({
      message: "Unauthorized",
    });
  }
};

const refreshToken = async (req, res) => {
  const oldRefreshToken = req.cookies.refreshToken; // it should have to be in the cookies otherwise the user's unauthorized

  if (!oldRefreshToken) {
    return res.status(409).json({
      message: "Unauthorized",
    });
  }

  try {
    // this is done to mainly to get the _id value of the logged in user to further sign the access token for the user
    const decoded = jwt.verify(oldRefreshToken, process.env.JWT_SECRET); // this throws error in case of mismatch of values/tokens

    const oldRefreshTokenHash = crypto
      .createHash("sha256")
      .update(oldRefreshToken)
      .digest("hex");

    // checking if the user's session hasn't been logout
    const session = await sessionModel.findOne({
      refreshTokenHash: oldRefreshTokenHash,
      revoked: false,
    });

    if (!session) {
      return res.status(401).json({
        message: "Invalid Refresh-Token",
      });
    }

    const accessToken = jwt.sign(
      {
        id: decoded.id,
        session: session.id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    const newRefreshToken = jwt.sign(
      {
        id: decoded.id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    const updatedRefreshTokenHash = crypto
      .createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");

    session.refreshTokenHash = updatedRefreshTokenHash;
    await session.save();

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      message: "Access token created",
      accessToken,
    });
  } catch (error) {
    res.status(400).json({
      message: "Unauthorized",
    });
  }
};

const logOut = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash,
    revoked: false,
  });

  if (!session) {
    return res.status(409).json({
      message: "Invalid token",
    });
  }

  session.revoked = true;
  await session.save();

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  res.status(200).json({
    message: "User logged out",
  });
};

const verifyingOTP = async (req, res) => {
  const { email, OTP } = req.body;

  if (!OTP) {
    return res.status(400).json({
      message: "Invalid OTP",
    });
  }

  const otpHash = crypto.createHash("sha256").update(OTP).digest("hex");
  const validOTP = await otpModel.findOne({
    otpHash,
    email,
  });

  if (!validOTP) {
    return res.status(401).json({
      message: "Invalid OTP",
    });
  }

  const user = await userModel.findByIdAndUpdate(validOTP.userId, {
    verified: true,
  });

  await otpModel.deleteMany({
    userId: validOTP.userId,
  });

  res.status(200).json({
    message: "Valid OTP",
  });
};

module.exports = { registerUser, getUser, refreshToken, logOut, verifyingOTP };
