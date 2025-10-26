
import React, { useState } from 'react';
import type { MealPlan, Recipe } from '../types';
import { ChevronDownIcon, UtensilsIcon, ListIcon, ChefHatIcon } from './icons';

interface RecipeCardProps {
  recipe: Recipe;
  isOpen: boolean;
  onToggle: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isOpen, onToggle }) => (
  <div className="border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden mb-4">
    <button
      onClick={onToggle}
      className="w-full p-4 text-left flex justify-between items-center bg-white hover:bg-gray-50 focus:outline-none"
    >
      <div className="flex items-center">
        <div className="bg-primary-dark text-white rounded-md p-2 mr-4">
          <UtensilsIcon className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold text-gray-500 text-sm uppercase tracking-wide">{recipe.day}</p>
          <h4 className="text-lg font-semibold text-primary-dark">{recipe.recipeName}</h4>
        </div>
      </div>
      <ChevronDownIcon
        className={`w-6 h-6 text-gray-500 transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`}
      />
    </button>
    <div
      className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-screen' : 'max-h-0'}`}
    >
      <div className="p-6 border-t border-gray-200 bg-gray-50">
        <p className="text-text-secondary italic mb-6">"{recipe.description}"</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-bold text-gray-800 mb-3 flex items-center"><ListIcon className="w-5 h-5 mr-2 text-primary" />Ingredients</h5>
            <ul className="list-disc list-inside space-y-1 text-text-secondary">
              {recipe.ingredients.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-gray-800 mb-3 flex items-center"><ChefHatIcon className="w-5 h-5 mr-2 text-primary" />Instructions</h5>
            <ol className="space-y-3 text-text-secondary">
              {recipe.instructions.map((step, index) => (
                <li key={index} className="flex">
                  <span className="bg-primary text-white rounded-full h-6 w-6 text-xs flex items-center justify-center font-bold mr-3 flex-shrink-0">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  </div>
);


interface MealPlanDisplayProps {
  mealPlan: MealPlan;
}

const MealPlanDisplay: React.FC<MealPlanDisplayProps> = ({ mealPlan }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div>
      <h3 className="text-3xl font-bold text-center text-gray-800 mb-2">Your Weekly Meal Plan</h3>
      <p className="text-center text-text-secondary mb-8">Here are 7 delicious meals, crafted just for you.</p>
      <div>
        {mealPlan.map((recipe, index) => (
          <RecipeCard 
            key={index} 
            recipe={recipe} 
            isOpen={openIndex === index}
            onToggle={() => handleToggle(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default MealPlanDisplay;
