export const CATEGORY_LABELS: Record<string, string> = {
  all: "Tout",
  proteine: "Protéines",
  glucide: "Glucides",
  collation: "Collations",
  plat: "Plats",
};

export const FULL_BODY_PROGRAM = [
  {
    name: "Pompes",
    target: "Pectoraux, épaules, triceps",
    defaultSets: 4,
    defaultReps: 10,
    defaultRest: 90,
    unit: "reps",
    tip: "Contrôle la descente (2s), explose en montant.",
  },
  {
    name: "Tractions",
    target: "Dos, biceps",
    defaultSets: 3,
    defaultReps: 6,
    defaultRest: 120,
    unit: "reps",
    tip: "Barre fixe ou cadre solide. Ajoute 1 rép dès que possible.",
  },
  {
    name: "Dips",
    target: "Triceps, bas des pecs",
    defaultSets: 3,
    defaultReps: 8,
    defaultRest: 90,
    unit: "reps",
    tip: "Entre deux chaises stables ou barres parallèles.",
  },
  {
    name: "Squats lestés/bidons",
    target: "Quadriceps, fessiers",
    defaultSets: 4,
    defaultReps: 15,
    defaultRest: 90,
    unit: "reps",
    tip: "Bidons d'eau de 5L ou sac à dos chargé. Dos droit.",
  },
  {
    name: "Fentes",
    target: "Jambes, équilibre",
    defaultSets: 3,
    defaultReps: 12,
    defaultRest: 90,
    unit: "reps",
    tip: "12 répétitions par jambe, genou arrière proche du sol.",
  },
  {
    name: "Gainage",
    target: "Abdos, lombaires",
    defaultSets: 3,
    defaultReps: 45,
    defaultRest: 60,
    unit: "sec",
    tip: "Reste aligné tête-bassin-talons. Respire calmement.",
  },
] as const;

export function formatCfa(amount: number): string {
  return `${Math.round(amount).toLocaleString("fr-FR")} FCFA`;
}

export function formatShortDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
  });
}
