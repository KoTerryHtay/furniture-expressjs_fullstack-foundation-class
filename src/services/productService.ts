// import { Prisma } from "@prisma/client";
import { Prisma } from "../generated/prisma";
// import { prisma, PrismaExtendFindManyArgs } from "./prismaClient";

import { prisma } from "./prismaClient";

// const prisma = new PrismaClient();

type PostArgs = {
  title: string;
  content: string;
  body: string;
  image: string;
  authorId: number;
  category: string;
  type: string;
  tags: string[];
};

export const createOneProduct = async (data: any) => {
  const productData: Prisma.ProductCreateInput = {
    name: data.name,
    description: data.description,
    price: data.price,
    discount: data.discount,
    inventory: data.inventory,
    category: {
      connectOrCreate: {
        where: { name: data.category },
        create: { name: data.category },
      },
    },
    type: {
      connectOrCreate: {
        where: { name: data.type },
        create: { name: data.type },
      },
    },
    images: {
      create: data.images,
    },
  };

  if (data.tags && data.tags.length > 0) {
    productData.tags = {
      connectOrCreate: data.tags.map((tagName: string) => ({
        where: { name: tagName },
        create: { name: tagName },
      })),
    };
  }

  return prisma.product.create({
    data: productData,
  });
};

export const updateOneProduct = async (productId: number, data: any) => {
  const productData: Prisma.ProductUpdateInput = {
    name: data.name,
    description: data.description,
    price: data.price,
    discount: data.discount,
    inventory: data.inventory,
    category: {
      connectOrCreate: {
        where: { name: data.category },
        create: { name: data.category },
      },
    },
    type: {
      connectOrCreate: {
        where: { name: data.type },
        create: { name: data.type },
      },
    },
  };

  if (data.tags && data.tags.length > 0) {
    productData.tags = {
      set: [],
      connectOrCreate: data.tags.map((tagName: string) => ({
        where: { name: tagName },
        create: { name: tagName },
      })),
    };
  }

  if (data.images && data.images.length > 0) {
    productData.images = {
      deleteMany: {},
      create: data.images,
    };
  }

  return prisma.product.update({
    where: { id: productId },
    data: productData,
  });
};

export const getProductById = async (id: number) => {
  return prisma.product.findUnique({
    where: { id },
    include: { images: true },
  });
};

export const deleteOneProduct = async (id: number) => {
  return prisma.product.delete({
    where: { id },
  });
};

export const getProductWithRelations = async (id: number, userId: number) => {
  return prisma.product.findUnique({
    where: { id },
    omit: {
      categoryId: true,
      typeId: true,
      createdAt: true,
      updatedAt: true,
    },
    include: {
      images: {
        select: {
          id: true,
          path: true,
        },
      },
      users: {
        where: { id: userId },
        select: {
          id: true,
        },
      },
    },
  });
};

export const getProductsList = async (option: Prisma.ProductFindManyArgs) => {
  return prisma.product.findMany(option);
};

export const getCategoryList = async () => {
  return prisma.category.findMany();
};

export const getTypeList = async () => {
  return prisma.type.findMany();
};
