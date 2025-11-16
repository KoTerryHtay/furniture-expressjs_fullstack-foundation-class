import { Request, Response, NextFunction } from "express";
import { body, param, query, validationResult } from "express-validator";
import { createError } from "../../utils/error";
import { errorCode } from "../../../config/errorCode";
import { getUserById } from "../../services/authService";
import { checkUserIfNotExist } from "../../utils/auth";
import { getOrSetCache } from "../../utils/cache";
import { checkModelIfExist } from "../../utils/check";
import {
  getCategoryList,
  getProductById,
  getProductsList,
  getProductWithRelations,
  getTypeList,
} from "../../services/productService";
// import { Prisma } from "@prisma/client";
import { Prisma } from "../../generated/prisma";
import {
  addProductToFavourite,
  removeProductFromFavourite,
} from "../../services/userService";
import { cacheQueue } from "../../jobs/queues/cacheQueue";

interface CustomRequest extends Request {
  userId?: number;
}

export const getProduct = [
  param("id", "Product ID is required").isInt({ gt: 0 }),
  async (req: CustomRequest, res: Response, next: NextFunction) => {
    const errors = validationResult(req).array({ onlyFirstError: true });

    // If validation error occurs
    if (errors.length > 0) {
      return next(createError(errors[0].msg, 400, errorCode.invalid));
    }

    const productId = req.params.id;
    const userId = req.userId;

    const user = await getUserById(userId!);
    checkUserIfNotExist(user);

    // const post = await getPostWithRelations(+postId);
    const cacheKey = `products:${JSON.stringify(productId)}`;

    const product = await getOrSetCache(cacheKey, async () => {
      return await getProductWithRelations(+productId, user!.id);
    });

    checkModelIfExist(product);

    res.status(200).json({ message: "Product Detail", product });
  },
];

export const getProductsByPagination = [
  query("cursor", "Cursor must be Post ID.").isInt({ gt: 0 }).optional(),
  query("limit", "Limit number must be unsigned integer.")
    .isInt({ gt: 3 })
    .optional(),
  async (req: CustomRequest, res: Response, next: NextFunction) => {
    const errors = validationResult(req).array({ onlyFirstError: true });

    // If validation error occurs
    if (errors.length > 0) {
      return next(createError(errors[0].msg, 400, errorCode.invalid));
    }

    const lastCursor = req.query.cursor;
    const limit = +(req.query.limit ?? 5);
    const category = req.query.category;
    const type = req.query.type;

    const userId = req.userId;
    const user = await getUserById(userId!);
    checkUserIfNotExist(user);

    let categoryList: number[] = [];
    let typeList: number[] = [];

    if (category) {
      categoryList = category
        .toString()
        .split(",")
        .map((c) => Number(c))
        .filter((c) => c > 0);
    }

    if (type) {
      typeList = type
        .toString()
        .split(",")
        .map((t) => Number(t))
        .filter((t) => t > 0);
    }

    console.log("categoryList >>>", categoryList);
    console.log("typeList >>>", typeList);

    const where: Prisma.ProductWhereInput = {
      AND: [
        categoryList.length > 0 ? { categoryId: { in: categoryList } } : {},
        { ...(typeList.length > 0 && { typeId: { in: typeList } }) },
      ],
    };

    const option: Prisma.ProductFindManyArgs = {
      where,
      take: limit + 1,
      skip: lastCursor ? 1 : 0,
      ...(lastCursor && { cursor: { id: +lastCursor } }),
      // cursor: lastCursor ? { id: +lastCursor } : undefined,
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        discount: true,
        status: true,
        images: {
          select: {
            id: true,
            path: true,
          },
          take: 1,
        },
      },
      orderBy: { id: "desc" },
    };

    // const posts = await getPostList(option);
    const cacheKey = `products:${JSON.stringify(req.query)}`;

    const products = await getOrSetCache(cacheKey, async () => {
      return await getProductsList(option);
    });

    const hasNextPage = products.length > limit;

    if (hasNextPage) {
      products.pop();
    }

    const newCursor =
      products.length > 0 ? products[products.length - 1].id : null;

    res.status(200).json({
      message: "Get All infinite posts",
      hasNextPage,
      newCursor,
      prevCursor: lastCursor,
      products,
    });
  },
];

export const getCategoryType = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const userId = req.userId;
  const user = await getUserById(userId!);
  checkUserIfNotExist(user);

  // const cacheKey = "category/filter-type";

  const categories = await getCategoryList();
  const types = await getTypeList();

  res.status(200).json({
    message: "Category & Types",
    categories,
    types,
  });
};

export const toggleFavourite = [
  body("productId", "Product ID must not be empty.").isInt({ gt: 0 }),
  body("favourite", "Favourite must not be empty.").isBoolean(),
  async (req: CustomRequest, res: Response, next: NextFunction) => {
    const errors = validationResult(req).array({ onlyFirstError: true });

    // If validation error occurs
    if (errors.length > 0) {
      return next(createError(errors[0].msg, 400, errorCode.invalid));
    }

    const userId = req.userId;
    const user = await getUserById(userId!);
    checkUserIfNotExist(user);

    const { productId, favourite } = req.body;
    // console.log({ productId, favourite });

    const checkProduct = await getProductById(productId);

    console.log({ checkProduct });

    checkModelIfExist(checkProduct);

    if (favourite) {
      await addProductToFavourite(user!.id, productId);
    } else {
      await removeProductFromFavourite(user!.id, productId);
    }

    await cacheQueue.add(
      "invalid-product-cache",
      {
        pattern: "products:*",
      },
      {
        jobId: `invalidate-${Date.now()}`,
        priority: 1,
      }
    );

    res.status(200).json({
      message: favourite
        ? "Successfully added favourite"
        : "Successfully removed favourite",
    });
  },
];
