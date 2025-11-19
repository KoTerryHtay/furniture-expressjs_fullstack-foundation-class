import express from "express";
import {
  authCheck,
  changeEmail,
  changePassword,
  changeUserName,
  confirmPassword,
  forgetPassword,
  login,
  logout,
  register,
  resetPassword,
  verifyOtp,
  verifyOtpForPassword,
} from "../../controllers/authController";

import { auth } from "../../middlewares/auth";

const authRoutes = express.Router();

authRoutes.post("/register", register);
authRoutes.post("/verify-otp", verifyOtp);
authRoutes.post("/confirm-password", confirmPassword);
authRoutes.post("/login", login);
authRoutes.post("/logout", logout);

authRoutes.post("/forget-password", forgetPassword);
authRoutes.post("/verify", verifyOtpForPassword);
authRoutes.post("/reset-password", resetPassword);

authRoutes.post("/change-password", changePassword);

authRoutes.post("/change-username", changeUserName);

authRoutes.post("/change-email", changeEmail);

authRoutes.get("/auth-check", auth, authCheck);

export default authRoutes;
