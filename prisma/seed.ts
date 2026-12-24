import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_USER_ID = "default-user-masseloc";

const LOCAL_FOODS = [
  {
    name: "Œuf bouilli",
    category: "proteine",
    calories: 78,
    protein: 6.3,
    unit: "1 œuf",
    priceCfa: 100,
  },
  {
    name: "Assiette d'attiéké + poisson frit",
    category: "plat",
    calories: 650,
    protein: 28,
    unit: "1 assiette",
    priceCfa: 700,
  },
  {
    name: "Sardine en boîte",
    category: "proteine",
    calories: 208,
    protein: 24,
    unit: "1 boîte",
    priceCfa: 450,
  },
  {
    name: "Pain + pâte d'arachide",
    category: "collation",
    calories: 390,
    protein: 14,
    unit: "1 demi-baguette",
    priceCfa: 250,
  },
  {
    name: "Banane douce",
    category: "collation",
    calories: 105,
    protein: 1.3,
    unit: "1 banane",
    priceCfa: 100,
  },
  {
    name: "Bouillie de mil/maïs enrichie (lait + arachides)",
    category: "plat",
    calories: 420,
    protein: 12,
    unit: "1 bol",
    priceCfa: 300,
  },
  {
    name: "Riz + haricots blancs (niébé)",
    category: "plat",
    calories: 560,
    protein: 20,
    unit: "1 assiette",
    priceCfa: 500,
  },
  {
    name: "Alloco/plantain bouilli",
    category: "glucide",
    calories: 320,
    protein: 2.5,
    unit: "1 portion",
    priceCfa: 300,
  },
  {
    name: "Arachides grillées (sachet)",
    category: "collation",
    calories: 285,
    protein: 13,
    unit: "1 sachet",
    priceCfa: 100,
  },
  {
    name: "Maquereau braisé/fumé",
    category: "proteine",
    calories: 310,
    protein: 26,
    unit: "1 pièce",
    priceCfa: 500,
  },
  {
    name: "Lait en poudre (cuillère)",
    category: "proteine",
    calories: 70,
    protein: 3.6,
    unit: "1 c. à soupe",
    priceCfa: 75,
  },
  {
    name: "Igname bouillie",
    category: "glucide",
    calories: 240,
    protein: 3,
    unit: "1 portion (200g)",
    priceCfa: 250,
  },
];

async function main() {
  const user = await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      name: "Champion Yopougon",
      currentWeight: 50,
      targetWeight: 65,
      dailyCalorieGoal: 2500,
      dailyProteinGoal: 90,
      dailyBudgetCfa: 2500,
    },
  });

  const existingWeights = await prisma.weightLog.count({
    where: { userId: user.id },
  });

  if (existingWeights === 0) {
    await prisma.weightLog.create({
      data: {
        weight: 50,
        userId: user.id,
        date: new Date(),
      },
    });
  }

  for (const food of LOCAL_FOODS) {
    await prisma.localFood.upsert({
      where: { name: food.name },
      update: {
        category: food.category,
        calories: food.calories,
        protein: food.protein,
        unit: food.unit,
        priceCfa: food.priceCfa,
      },
      create: food,
    });
  }

  console.log(
    `Seed MasseLoc terminé : utilisateur "${user.name}" (${user.currentWeight}kg -> ${user.targetWeight}kg), ${LOCAL_FOODS.length} aliments locaux.`
  );
}

main()
  .catch((e) => {
    console.error("Erreur seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
