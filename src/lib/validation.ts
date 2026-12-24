import { z } from "zod";

export const foodCategories = ["proteine", "glucide", "collation", "plat"] as const;

export const createFoodSchema = z.object({
  name: z.string().trim().min(2, "Le nom est trop court").max(80),
  category: z.enum(foodCategories, {
    errorMap: () => ({ message: "Catégorie invalide" }),
  }),
  calories: z.coerce.number().int().min(1, "Calories invalides").max(5000),
  protein: z.coerce.number().min(0, "Protéines invalides").max(300),
  unit: z.string().trim().min(1, "Unité requise").max(40),
  priceCfa: z.coerce.number().int().min(0, "Prix invalide").max(50000),
});

export const createMealSchema = z.object({
  foodId: z.string().min(1, "Aliment requis"),
  quantity: z.coerce.number().positive("Quantité positive requise").max(20).default(1),
});

export const createWeightSchema = z.object({
  weight: z.coerce
    .number()
    .min(30, "Poids minimum : 30 kg")
    .max(200, "Poids maximum : 200 kg"),
  date: z.string().optional(),
});

export const createWorkoutSchema = z.object({
  exercise: z.string().trim().min(2, "Exercice requis").max(80),
  sets: z.coerce.number().int().min(1, "Min 1 série").max(20),
  reps: z.coerce.number().int().min(1, "Min 1 rép / seconde").max(300),
  restSeconds: z.coerce.number().int().min(15).max(300).default(90),
});
