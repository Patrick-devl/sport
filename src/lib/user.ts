import { prisma } from "./prisma";

export const DEFAULT_USER_ID = "default-user-masseloc";

export async function getDefaultUser() {
  const user = await prisma.user.findUnique({
    where: { id: DEFAULT_USER_ID },
  });

  if (user) return user;

  return prisma.user.create({
    data: {
      id: DEFAULT_USER_ID,
      name: "Champion Yopougon",
      currentWeight: 50,
      targetWeight: 65,
      dailyCalorieGoal: 2500,
      dailyProteinGoal: 90,
      dailyBudgetCfa: 2500,
    },
  });
}

export function getStartOfToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

export function getEndOfToday(): Date {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  return now;
}
