
import React from 'react';
import type { Preferences, DietOption, SkillOption, PrepTimeOption } from '../types';
import { ChefHatIcon, ClockIcon } from './icons';

const dietOptions: DietOption[] = ['None', 'Vegetarian', 'Vegan', 'Gluten-Free'];
const skillOptions: { label: SkillOption; icons: number }[] = [
  { label: 'Beginner', icons: 1 },
  { label: 'Intermediate', icons: 2 },
  { label: 'Advanced', icons: 3 },
];
const prepTimeOptions: PrepTimeOption[] = ['Under 30 mins', '30-60 mins', 'Over 60 mins'];

interface PreferencesFormProps {
  preferences: Preferences;
  onChange: (newPreferences: Partial<Preferences>) => void;
}

const PreferencesForm: React.FC<PreferencesFormProps> = ({ preferences, onChange }) => {
  const baseCardButtonClasses = "w-full text-left p-3 rounded-lg border-2 transition-all duration-200 flex items-center space-x-3 font-semibold";
  const activeCardButtonClasses = "bg-primary border-primary-dark text-white shadow-md";
  const inactiveCardButtonClasses = "bg-gray-50 border-gray-200 text-gray-700 hover:border-primary hover:bg-green-50";
  
  return (
    <div className="flex flex-col">
      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
        <span className="bg-primary text-white rounded-full h-8 w-8 text-sm font-bold flex items-center justify-center mr-3">2</span>
        Set Your Preferences
      </h3>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dietary Needs
          </label>
          <div className="grid grid-cols-2 gap-2">
            {dietOptions.map(option => (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ diet: option })}
                className={`px-4 py-2 text-sm font-semibold rounded-full border transition-colors duration-200 ${
                  preferences.diet === option ? 'bg-primary border-primary-dark text-white' : 'bg-white border-gray-300 text-gray-600 hover:border-primary'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cooking Skill
          </label>
          <div className="space-y-2">
            {skillOptions.map(({ label, icons }) => (
              <button
                key={label}
                type="button"
                onClick={() => onChange({ skill: label })}
                className={`${baseCardButtonClasses} ${preferences.skill === label ? activeCardButtonClasses : inactiveCardButtonClasses}`}
              >
                <span className="flex">
                  {Array.from({ length: icons }).map((_, i) => (
                    <ChefHatIcon key={i} className={`w-5 h-5 ${preferences.skill === label ? 'text-yellow-300' : 'text-primary'}`} />
                  ))}
                </span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prep Time
          </label>
          <div className="space-y-2">
            {prepTimeOptions.map(option => (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ prepTime: option })}
                className={`${baseCardButtonClasses} ${preferences.prepTime === option ? activeCardButtonClasses : inactiveCardButtonClasses}`}
              >
                <ClockIcon className="w-5 h-5" />
                <span>{option}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreferencesForm;
