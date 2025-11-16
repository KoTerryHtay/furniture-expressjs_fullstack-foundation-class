import { Request, Response, NextFunction } from "express";
import { query, validationResult } from "express-validator";
import { errorCode } from "../../../config/errorCode";
import { authorise } from "../../utils/authorise";
import { getUserById, updateUser } from "../../services/authService";
import { checkUserIfNotExist } from "../../utils/auth";
import { checkUploadFile } from "../../utils/check";
import { unlink } from "node:fs/promises";
import path from "path";

import ImageQueue from "../../jobs/queues/imageQueue";

interface CustomRequest extends Request {
  userId?: number;
}

export const changeLanguage = [
  query("lng", "Invalid Language code.")
    .trim()
    .notEmpty()
    .matches("^[a-z]+$")
    .isLength({ min: 2, max: 3 }),
  (req: CustomRequest, res: Response, next: NextFunction) => {
    const errors = validationResult(req).array({ onlyFirstError: true });

    if (errors.length > 0) {
      const error: any = new Error(errors[0].msg);
      error.status = 400;
      error.code = errorCode.invalid;
      return next(error);
    }

    const { lng } = req.query;

    res.cookie("i18next", lng);
    res.status(200).json({
      message: req.t("changeLan", { lang: lng }),
    });
  },
];

export const testPermission = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const info: any = {
    title: "Testing Permission",
  };
  const userId = req.userId;
  const user = await getUserById(userId!);
  checkUserIfNotExist(user);

  // if user.role === "AUTHOR"
  // content = "You are an author"

  const can = authorise(true, user!.role, "AUTHOR");

  if (can) {
    info.content = "You have permission to read this";
  }

  res.status(200).json({ info });
};

export const uploadProfile = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const userId = req.userId;
  const image = req.file;

  const user = await getUserById(userId!);
  checkUserIfNotExist(user);

  console.log({ image });
  checkUploadFile(image);

  const fileName = image!.filename;
  // const filePath = image!.path;
  // const filePath = image!.path.replace("\\", "/");

  if (user?.image) {
    try {
      const filePath = path.join(
        __dirname,
        "../../..",
        "/uploads/images",
        user!.image!
      );
      await unlink(filePath);
    } catch (error) {
      console.log(error);
    }
  }

  const userData = {
    image: fileName,
  };

  await updateUser(user!.id, userData);

  res.status(200).json({
    message: "Profile picture uploaded successfully.",
    image: `uploads/images/${fileName}`,
  });
};

export const uploadProfileMultiple = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const userId = req.userId;
  const image = req.files;

  console.log("req.files >>>", req.files);

  const user = await getUserById(userId!);
  checkUserIfNotExist(user);

  // console.log({ image });
  // checkUploadFile(image);

  const fileName: string[] = [];

  // if (user?.image) {
  //   try {
  //     const filePath = path.join(
  //       __dirname,
  //       "../../..",
  //       "/uploads/images",
  //       user!.image!
  //     );
  //     await unlink(filePath);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }

  // const userData = {
  //   image: fileName,
  // };

  // await updateUser(user!.id, userData);

  res.status(200).json({
    message: "Profile picture uploaded successfully.",
    // image: `uploads/images/${fileName}`,
  });
};

export const uploadProfileOptimize = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const userId = req.userId;
  const image = req.file;

  const user = await getUserById(userId!);
  checkUserIfNotExist(user);

  // console.log({ image });
  checkUploadFile(image);

  const splitFileName = req.file?.filename.split(".")[0];

  const job = await ImageQueue.add(
    "optimize-image",
    {
      filePath: req.file?.path,
      fileName: `${splitFileName}.webp`,
      width: 200,
      height: 200,
      quality: 50,
    },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    }
  );

  // const fileName = Date.now() + "-" + `${Math.round(Math.random() * 1e9)}.webp`;

  // try {
  //   const optimizedImagePath = path.join(
  //     __dirname,
  //     "../../..",
  //     "/uploads/images",
  //     fileName
  //   );

  //   // console.log("optimizedImagePath >>>", optimizedImagePath);
  //   //  \projects\FullStack Developer Class\furniture-backend\uploads\images\1745552198874-59029687.webp

  //   await sharp(req.file?.buffer)
  //     .resize(200, 200)
  //     .webp({ quality: 50 })
  //     .toFile(optimizedImagePath);
  // } catch (error) {
  //   console.error(error);
  //   res.status(500).json({ message: "Image optimization failed." });
  //   return;
  // }

  if (user?.image) {
    try {
      const originalFilePath = path.join(
        __dirname,
        "../../..",
        "/uploads/images",
        user!.image!
      );
      const optimizedFilePath = path.join(
        __dirname,
        "../../..",
        "/uploads/optimize",
        user!.image!.split(".")[0] + ".webp"
      );
      await unlink(originalFilePath);
      await unlink(optimizedFilePath);
    } catch (error) {
      console.log(error);
    }
  }

  const userData = {
    image: req.file?.filename,
  };

  await updateUser(user!.id, userData);

  res.status(200).json({
    message: "Profile picture uploaded successfully.",
    image: splitFileName + ".webp",
    jobId: job.id,
  });
};

// Just for testing
export const getMyPhoto = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const file = path.join(
    __dirname,
    "../../..",
    "/uploads/images/1745491878923-567036267-2048px.jpg"
  );

  res.sendFile(file, (err) => {
    res.status(404).send("File not found");
  });
};
