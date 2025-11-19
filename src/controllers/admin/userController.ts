import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { errorCode } from "../../../config/errorCode";
import { getUserById } from "../../services/authService";

interface CustomRequest extends Request {
  user?: any;
  userId?: any;
}

export const getAllUsers = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const user = req.user;
  res.status(200).json({
    message: req.t("welcome"),
    currentUserRole: user.role,
  });
};

export const getProfileInfo = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  // const userId = req.userId;

  // console.log("getProfileInfo userId >>>", userId);

  const refreshToken = req.cookies ? req.cookies.refreshToken : null;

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
  // console.log("Successfully Fetch User Profile Info >>>", user);

  if (user!.phone !== decoded.phone) {
    const error: any = new Error("You are not an authenticated user.");
    error.status = 401;
    error.code = errorCode.unauthenticated;
    return next(error);
  }

  res.status(200).json({
    message: "Successfully Fetch User Profile Info.",
    user,
  });
};
