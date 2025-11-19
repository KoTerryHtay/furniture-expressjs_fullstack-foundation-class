import { PrismaClient, Prisma } from "../generated/prisma";
import * as bcrypt from "bcrypt";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();

const IMAGE_URL = "";
const categories = ["Wooden", "Bamboo", "Metal"];
const types = ["Seating", "Tables", "Lying", "Entertainment", "Desk"];

function createRandomUser(): Prisma.UserCreateInput {
  return {
    phone: faker.phone.number({ style: "international" }),
    password: "",
    randToken: faker.internet.jwt(),
  };
}

const userData = faker.helpers.multiple(createRandomUser, { count: 5 });

function randomInventory() {
  return faker.number.int({ min: 5, max: 100 });
}

function randomPrice() {
  return new Prisma.Decimal(
    faker.number.float({ min: 50, max: 5000 }).toFixed(2)
    // faker.number.float({ min: 50, max: 5000, precision: 0.01 }).toFixed(2)
  );
}

function randomCreatedAt() {
  return faker.date.recent({ days: 365 });
}

async function upsertCategoriesAndTypes() {
  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of types) {
    await prisma.type.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
}

async function createProducts() {
  for (const categoryName of categories) {
    for (const typeName of types) {
      for (let i = 1; i <= 5; i++) {
        const productName = `${categoryName} ${typeName} Product #${i}`;
        const exists = await prisma.product.findFirst({
          where: { name: productName },
        });
        if (exists) continue;
        await prisma.product.create({
          data: {
            name: productName,
            description: faker.lorem.words(
              faker.number.int({ min: 50, max: 100 })
            ),
            price: randomPrice(),
            inventory: randomInventory(),
            createdAt: randomCreatedAt(),
            category: { connect: { name: categoryName } },
            type: { connect: { name: typeName } },
            images: { create: [{ path: IMAGE_URL }] },
          },
        });
      }
    }
  }
}

async function main() {
  console.log("Start seeding...");

  // const salt = await bcrypt.genSalt(10);
  // const password = await bcrypt.hash("12345678", salt);

  // for (const u of userData) {
  //   u.password = password;
  //   await prisma.user.create({ data: u });
  // }

  await upsertCategoriesAndTypes();
  await createProducts();

  console.log("Seeding finished.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
