import React from 'react';
import type { SavedMealPlan } from '../types';
import { EyeIcon, TrashIcon, XIcon, BookmarkIcon } from './icons';

interface SavedPlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  plans: SavedMealPlan[];
  onView: (plan: SavedMealPlan) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const SavedPlansModal: React.FC<SavedPlansModalProps> = ({ isOpen, onClose, plans, onView, onDelete, onClearAll }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">My Saved Meal Plans</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800">
            <XIcon className="w-6 h-6" />
          </button>
        </header>
        <main className="p-6 overflow-y-auto flex-grow">
          {plans.length === 0 ? (
            <div className="text-center py-12">
              <BookmarkIcon className="w-16 h-16 mx-auto text-gray-300" />
              <h3 className="mt-4 text-lg font-semibold text-gray-700">No Saved Plans Yet</h3>
              <p className="mt-1 text-gray-500">Generate a meal plan and save it to see it here!</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {plans.map(savedPlan => (
                <li key={savedPlan.id} className="p-4 border rounded-lg bg-gray-50 flex items-center justify-between transition-shadow hover:shadow-md">
                  <div>
                    <p className="text-xs text-gray-500">Saved on {new Date(savedPlan.savedAt).toLocaleDateString()}</p>
                    <p className="font-semibold text-gray-800">
                      {savedPlan.plan.slice(0, 3).map(r => r.recipeName).join(', ')}...
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onView(savedPlan)}
                      className="p-2 rounded-full text-gray-600 hover:bg-primary hover:text-white transition-colors"
                      aria-label="View plan"
                    >
                      <EyeIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onDelete(savedPlan.id)}
                      className="p-2 rounded-full text-gray-600 hover:bg-red-500 hover:text-white transition-colors"
                      aria-label="Delete plan"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </main>
        {plans.length > 0 && (
          <footer className="p-4 border-t text-right">
            <button
              onClick={onClearAll}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Clear All Plans
            </button>
          </footer>
        )}
      </div>
    </div>
  );
};

export default SavedPlansModal;
