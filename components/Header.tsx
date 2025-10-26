import React from 'react';
import { ReceiptIcon, BookmarkIcon } from './icons';

interface HeaderProps {
  savedPlansCount: number;
  onShowSavedPlans: () => void;
}

const Header: React.FC<HeaderProps> = ({ savedPlansCount, onShowSavedPlans }) => {
  return (
    <header className="bg-surface shadow-md sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center text-primary">
          <ReceiptIcon className="w-10 h-10 mr-3" />
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Receipt<span className="text-secondary">2</span>Recipe
            <span className="ml-2 text-base font-medium text-text-secondary">by chef bube</span>
          </h1>
        </div>
        <button
          onClick={onShowSavedPlans}
          className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        >
          <BookmarkIcon className="w-5 h-5 mr-2" />
          Saved Plans
          {savedPlansCount > 0 && (
            <span className="absolute -top-2 -right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary rounded-full">
              {savedPlansCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;