export type DietOption = 'None' | 'Vegetarian' | 'Vegan' | 'Gluten-Free';
export type SkillOption = 'Beginner' | 'Intermediate' | 'Advanced';
export type PrepTimeOption = 'Under 30 mins' | '30-60 mins' | 'Over 60 mins';

export interface Preferences {
  diet: DietOption;
  skill: SkillOption;
  prepTime: PrepTimeOption;
}

export interface Recipe {
  day: string;
  recipeName: string;
  description: string;
  ingredients: string[];
  instructions: string[];
}

export type MealPlan = Recipe[];

export interface SavedMealPlan {
  id: string;
  savedAt: string;
  plan: MealPlan;
}
