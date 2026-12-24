import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const estimateSchema = z.object({
  query: z.string().trim().min(2, "Entre un nom d'aliment").max(80),
});

const LOCAL_FALLBACKS: Array<{
  keywords: string[];
  calories: number;
  protein: number;
  unit: string;
  priceCfa: number;
  category: "proteine" | "glucide" | "collation" | "plat";
}> = [
  { keywords: ["garba", "attiéké", "attieke", "thon"], calories: 680, protein: 28, unit: "1 assiette", priceCfa: 600, category: "plat" },
  { keywords: ["alloco", "plantain"], calories: 340, protein: 2.5, unit: "1 portion", priceCfa: 300, category: "glucide" },
  { keywords: ["foutou", "banane"], calories: 420, protein: 3.5, unit: "1 boule", priceCfa: 500, category: "glucide" },
  { keywords: ["placali", "sauce graine"], calories: 520, protein: 12, unit: "1 assiette", priceCfa: 600, category: "plat" },
  { keywords: ["kedjenou", "poulet", "braisé", "braise"], calories: 380, protein: 36, unit: "1 portion", priceCfa: 1000, category: "proteine" },
  { keywords: ["riz", "sauce", "tchep", "thieb"], calories: 580, protein: 22, unit: "1 assiette", priceCfa: 700, category: "plat" },
  { keywords: ["oeuf", "œuf", "omelette"], calories: 155, protein: 12.6, unit: "2 œufs", priceCfa: 200, category: "proteine" },
  { keywords: ["sardine", "maquereau", "poisson"], calories: 250, protein: 24, unit: "1 portion", priceCfa: 500, category: "proteine" },
  { keywords: ["arachide", "cacahuete", "pâte"], calories: 290, protein: 13, unit: "1 sachet", priceCfa: 100, category: "collation" },
  { keywords: ["pain", "baguette"], calories: 270, protein: 9, unit: "1 demi-baguette", priceCfa: 150, category: "glucide" },
  { keywords: ["lait", "yaourt"], calories: 120, protein: 6.5, unit: "1 verre", priceCfa: 200, category: "proteine" },
  { keywords: ["igname", "manioc", "patate"], calories: 240, protein: 3, unit: "1 portion (200g)", priceCfa: 250, category: "glucide" },
  { keywords: ["haricot", "niebe", "niébé", "lentille"], calories: 340, protein: 19, unit: "1 bol", priceCfa: 350, category: "plat" },
  { keywords: ["bouillie", "mil", "mais", "maïs"], calories: 350, protein: 10, unit: "1 bol", priceCfa: 250, category: "plat" },
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = estimateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Requête invalide." },
        { status: 400 }
      );
    }

    const query = parsed.data.query;
    const lower = query.toLowerCase();

    // 1. Try Open Food Facts public API
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        query
      )}&search_simple=1&action=process&json=1&page_size=5&fields=product_name,nutriments`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);

      const res = await fetch(url, {
        signal: controller.signal,
        headers: { "User-Agent": "MasseLoc/1.0 (https://masseloc.local)" },
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const products: Array<{
          product_name?: string;
          nutriments?: Record<string, number>;
        }> = data.products ?? [];

        const match = products.find(
          (p) =>
            p.nutriments &&
            (typeof p.nutriments["energy-kcal_100g"] === "number" ||
              typeof p.nutriments["energy-kcal"] === "number")
        );

        if (match && match.nutriments) {
          const kcal = Math.round(
            match.nutriments["energy-kcal_100g"] ??
              match.nutriments["energy-kcal"] ??
              0
          );
          const prot = Math.round(
            (match.nutriments["proteins_100g"] ??
              match.nutriments["proteins"] ??
              0) * 10
          ) / 10;

          if (kcal > 0) {
            return NextResponse.json({
              source: "openfoodfacts",
              matchedName: match.product_name ?? query,
              calories: kcal,
              protein: prot,
              unit: "100g",
              category: prot >= 15 ? "proteine" : kcal >= 300 ? "plat" : "collation",
              note: "Estimation via Open Food Facts (pour 100g). Ajuste selon ta portion.",
            });
          }
        }
      }
    } catch {
      // Fallback to local Ivorian dictionary below
    }

    // 2. Fallback to local dictionary
    const localMatch = LOCAL_FALLBACKS.find((item) =>
      item.keywords.some((kw) => lower.includes(kw))
    );

    if (localMatch) {
      return NextResponse.json({
        source: "local",
        matchedName: query,
        calories: localMatch.calories,
        protein: localMatch.protein,
        unit: localMatch.unit,
        priceCfa: localMatch.priceCfa,
        category: localMatch.category,
        note: "Estimation locale ivoirienne (Open Food Facts indisponible ou sans résultat).",
      });
    }

    return NextResponse.json({
      source: "default",
      matchedName: query,
      calories: 250,
      protein: 8,
      unit: "1 portion",
      category: "plat",
      note: "Aucune correspondance exacte trouvée. Valeurs par défaut proposées, ajuste-les librement.",
    });
  } catch (error) {
    console.error("POST /api/foods/estimate error:", error);
    return NextResponse.json(
      { error: "Impossible d'estimer les calories pour le moment." },
      { status: 500 }
    );
  }
}
