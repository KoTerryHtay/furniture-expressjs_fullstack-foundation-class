// import { PrismaClient } from "@prisma/client";
import { PrismaClient } from "../generated/prisma";
const prisma = new PrismaClient();

export const getSettingStatus = async (key: "maintenance" | "") => {
  return prisma.setting.findUnique({
    where: {
      key,
    },
  });
};

export const createOrUpdateSetting = async (
  key: "maintenance" | "",
  value: string
) => {
  return prisma.setting.upsert({
    where: {
      key,
    },
    update: {
      value,
    },
    create: {
      key,
      value,
    },
  });
};
