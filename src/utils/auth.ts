import { NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { errorCode } from "../../config/errorCode";
import { getUserById } from "../services/authService";

export const checkUserExist = (user: any) => {
  if (user) {
    const error: any = new Error(
      "This phone number has already been registered"
    );
    error.status = 409; // Conflict
    error.code = errorCode.userExist;
    throw error;
  }
};

export const checkOtpErrorIfSameDate = (
  isSameDate: boolean,
  errorCount: number
) => {
  if (isSameDate && errorCount === 5) {
    const error: any = new Error(
      "OTP is wrong for 5 times.Please try again tomorrow"
    );
    error.status = 401;
    error.code = errorCode.overLimit;
    throw error;
  }
};

export const checkOtpRow = (otpRow: any) => {
  if (!otpRow) {
    const error: any = new Error("Phone number is incorrect");
    error.status = 400; // Bad Request
    error.code = errorCode.invalid;
    throw error;
  }
};

export const checkUserIfNotExist = (user: any) => {
  if (!user) {
    const error: any = new Error("This phone has not registered.");
    error.status = 401;
    error.code = errorCode.unauthenticated;
    throw error;
  }
};

export const checkTokenUser = async (
  refreshToken: any,
  next: NextFunction,
  currentPassword: string
) => {
  if (!refreshToken) {
    const error: any = new Error("You are not an authenticated user.");
    error.status = 401;
    error.code = errorCode.unauthenticated;
    return next(error);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET!) as {
      id: number;
      phone: string;
    };
  } catch (err) {
    const error: any = new Error("You are not an authenticated user.");
    error.status = 401;
    error.code = errorCode.unauthenticated;
    return next(error);
  }

  if (isNaN(decoded.id)) {
    const err: any = new Error("You are not an authenticated user.");
    err.status = 401;
    err.code = errorCode.unauthenticated;
    return next(err);
  }

  const user = await getUserById(decoded.id);
  if (!user) {
    const error: any = new Error("This phone has not registered.");
    error.status = 401;
    error.code = errorCode.unauthenticated;
    throw error;
  }
  // console.log("user >>>", user);

  if (user!.phone !== decoded.phone) {
    const error: any = new Error("You are not an authenticated user.");
    error.status = 401;
    error.code = errorCode.unauthenticated;
    return next(error);
  }

  // check current password with password
  const isMatchPassword = await bcrypt.compare(currentPassword, user!.password);

  if (!isMatchPassword) {
    const error: any = new Error("wrong password");
    error.status = 401;
    error.code = errorCode.invalid;
    return next(error);
  }

  // console.log("isMatchPassword >>>", isMatchPassword);

  return user;
};
