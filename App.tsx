
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Preferences, MealPlan, SavedMealPlan } from './types';
import { generateMealPlanFromReceipt } from './services/geminiService';
import Header from './components/Header';
import ReceiptUpload from './components/ReceiptUpload';
import PreferencesForm from './components/PreferencesForm';
import MealPlanDisplay from './components/MealPlanDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import SavedPlansModal from './components/SavedPlansModal';
import { BotIcon, SaveIcon } from './components/icons';

const SAVED_PLANS_KEY = 'receipt2recipe_saved_plans';

const App: React.FC = () => {
  const [receiptImage, setReceiptImage] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>({
    diet: 'None',
    skill: 'Beginner',
    prepTime: 'Under 30 mins',
  });
  const [activeMealPlan, setActiveMealPlan] = useState<MealPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastGeneratedPlanId, setLastGeneratedPlanId] = useState<string | null>(null);

  const [savedPlans, setSavedPlans] = useState<SavedMealPlan[]>([]);
  const [isSavedPlansModalOpen, setIsSavedPlansModalOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const storedPlans = localStorage.getItem(SAVED_PLANS_KEY);
      if (storedPlans) {
        setSavedPlans(JSON.parse(storedPlans));
      }
    } catch (e) {
      console.error("Failed to load saved plans from localStorage", e);
    }
  }, []);

  const persistSavedPlans = (plans: SavedMealPlan[]) => {
    try {
      localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(plans));
      setSavedPlans(plans);
    } catch (e) {
      console.error("Failed to save plans to localStorage", e);
      setError("Could not save your plans. Your browser's storage might be full.");
    }
  };
  
  const handleSubmit = useCallback((imageFile?: File) => {
    const fileToProcess = imageFile || receiptImage;
    if (!fileToProcess) {
      setError('Please upload a receipt image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setActiveMealPlan(null);
    setLastGeneratedPlanId(null);

    const reader = new FileReader();
    reader.readAsDataURL(fileToProcess);
    
    reader.onloadend = async () => {
      try {
        const base64String = (reader.result as string)?.split(',')[1];
        if (!base64String) {
          throw new Error("Failed to convert image to base64.");
        }
        
        const plan = await generateMealPlanFromReceipt(base64String, preferences);
        setActiveMealPlan(plan);
        setLastGeneratedPlanId(`temp-${Date.now()}`); // A temporary ID to check if it's saved
// FIX: Added missing closing brace for the try block.
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    reader.onerror = () => {
        setError("Error reading the image file. It might be corrupted.");
        setIsLoading(false);
    };
  }, [receiptImage, preferences]);

  const handleImageUpload = (file: File, generateNow = false) => {
    setReceiptImage(file);
    setReceiptPreview(URL.createObjectURL(file));
    setActiveMealPlan(null);
    setLastGeneratedPlanId(null);
    setError(null);

    if (generateNow) {
      handleSubmit(file);
    }
  };

  const handlePreferencesChange = (newPreferences: Partial<Preferences>) => {
    setPreferences(prev => ({ ...prev, ...newPreferences }));
  };
  
  const handleSavePlan = () => {
    if (!activeMealPlan) return;
    const newSavedPlan: SavedMealPlan = {
      id: `plan-${Date.now()}`,
      savedAt: new Date().toISOString(),
      plan: activeMealPlan,
    };
    persistSavedPlans([newSavedPlan, ...savedPlans]);
    setLastGeneratedPlanId(newSavedPlan.id); // Update to the real ID after saving
  };
  
  const handleDeletePlan = (id: string) => {
    if (window.confirm('Are you sure you want to delete this meal plan?')) {
      const updatedPlans = savedPlans.filter(p => p.id !== id);
      persistSavedPlans(updatedPlans);
    }
  };

  const handleClearAllPlans = () => {
    if (window.confirm('Are you sure you want to delete ALL saved meal plans? This action cannot be undone.')) {
      persistSavedPlans([]);
      setIsSavedPlansModalOpen(false);
    }
  };

  const handleViewPlan = (savedPlan: SavedMealPlan) => {
    setActiveMealPlan(savedPlan.plan);
    setLastGeneratedPlanId(savedPlan.id); // To show it's a saved plan
    setIsSavedPlansModalOpen(false);
  };

  const isCurrentPlanSaved = useMemo(() => {
    if (!lastGeneratedPlanId || lastGeneratedPlanId.startsWith('temp-')) {
        return false;
    }
    return savedPlans.some(p => p.id === lastGeneratedPlanId);
  }, [lastGeneratedPlanId, savedPlans]);

  return (
    <div className="min-h-screen bg-gray-50 text-text-primary font-sans">
      <Header 
        savedPlansCount={savedPlans.length} 
        onShowSavedPlans={() => setIsSavedPlansModalOpen(true)}
      />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto bg-surface rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 md:p-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Unlock Your Kitchen's Potential</h2>
            <p className="text-text-secondary mb-8">Turn your grocery receipt into a delicious, personalized week-long meal plan in seconds.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <ReceiptUpload onImageUpload={handleImageUpload} preview={receiptPreview} />
              <PreferencesForm preferences={preferences} onChange={handlePreferencesChange} />
            </div>

            <div className="text-center">
              <button
                onClick={() => handleSubmit()}
                disabled={!receiptImage || isLoading}
                className="w-full md:w-auto inline-flex items-center justify-center px-8 py-4 bg-primary text-white font-bold rounded-full hover:bg-primary-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary focus:ring-opacity-50 shadow-md"
              >
                <BotIcon className="w-6 h-6 mr-3" />
                {isLoading ? 'Generating Your Masterpiece...' : 'Generate Meal Plan'}
              </button>
            </div>
          </div>

          {isLoading && <LoadingSpinner />}
          
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mx-6 md:mx-10 mb-8 rounded-r-lg" role="alert">
              <p className="font-bold">Oops!</p>
              <p>{error}</p>
            </div>
          )}

          {activeMealPlan && !isLoading && (
            <div className="bg-gray-100 p-6 md:p-10">
               <div className="text-right mb-6">
                <button
                  onClick={handleSavePlan}
                  disabled={isCurrentPlanSaved}
                  className="inline-flex items-center px-6 py-2 bg-secondary text-text-primary font-bold rounded-full hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed disabled:text-gray-500 transition-colors duration-200 shadow-sm"
                >
                  <SaveIcon className="w-5 h-5 mr-2" />
                  {isCurrentPlanSaved ? 'Plan Saved' : 'Save Plan'}
                </button>
              </div>
              <MealPlanDisplay mealPlan={activeMealPlan} />
            </div>
          )}
        </div>
        <footer className="text-center text-gray-500 mt-8 text-sm">
          <p>&copy; {new Date().getFullYear()} Receipt2Recipe by chef bube. Powered by AI.</p>
        </footer>
      </main>
      <SavedPlansModal 
        isOpen={isSavedPlansModalOpen}
        onClose={() => setIsSavedPlansModalOpen(false)}
        plans={savedPlans}
        onView={handleViewPlan}
        onDelete={handleDeletePlan}
        onClearAll={handleClearAllPlans}
      />
    </div>
  );
};

export default App;