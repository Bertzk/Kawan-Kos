import React, { useState, useEffect } from 'react';
import { UserProfile, PhysicalSymptom, MealLogItem } from './types';
import { DEFAULT_PROFILE } from './constants';
import { DashboardTab } from './components/DashboardTab';
import { MealChatTab } from './components/MealChatTab';
import { EmergencyTriageTab } from './components/EmergencyTriageTab';
import { ProfileModal } from './components/ProfileModal';
import {
  LayoutDashboard,
  MessageSquareText,
  HeartPulse,
  User,
  Settings,
  ShieldCheck
} from 'lucide-react';

export default function App() {
  // Local storage persisted state
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('kawankos_profile');
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [symptom, setSymptom] = useState<PhysicalSymptom>(() => {
    try {
      const saved = localStorage.getItem('kawankos_symptom');
      return (saved as PhysicalSymptom) || PhysicalSymptom.SEHAT;
    } catch {
      return PhysicalSymptom.SEHAT;
    }
  });

  const [meals, setMeals] = useState<MealLogItem[]>(() => {
    try {
      const saved = localStorage.getItem('kawankos_meals_today');
      return saved ? JSON.parse(saved) : [
        {
          id: 'initial_1',
          timestamp: '08:15',
          mealName: 'Nasi Kuning Telur Balado Kantin',
          cost: 11000,
          calories: 420,
          proteinGrams: 12,
          fiberRating: 'Cukup',
          healthImpactNote: 'Sarapan standar kos'
        }
      ];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'emergency'>('dashboard');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem('kawankos_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('kawankos_symptom', symptom);
  }, [symptom]);

  useEffect(() => {
    localStorage.setItem('kawankos_meals_today', JSON.stringify(meals));
  }, [meals]);

  const handleAddMeal = (newMeal: Omit<MealLogItem, 'id' | 'timestamp'>) => {
    const item: MealLogItem = {
      ...newMeal,
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    setMeals(prev => [item, ...prev]);
  };

  const totalSpent = meals.reduce((sum, m) => sum + m.cost, 0);
  const remainingBudget = Math.max(0, profile.dailyBudgetLimit - totalSpent);

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center text-slate-800">
      {/* Mobile container constraint */}
      <div className="w-full max-w-md bg-slate-100 min-h-screen flex flex-col relative shadow-xl">
        {/* Top Floating App Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-3 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-brand-500/20">
              KK
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 tracking-tight text-sm">KawanKos</span>
                <span className="bg-brand-100 text-brand-800 text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase">
                  AI Mahasiswa
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium truncate max-w-[180px]">
                {profile.campusOrArea}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsProfileOpen(true)}
              className="p-2 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-xl transition"
              title="Edit Profil & Budget"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Main Body per Tab */}
        <main className="flex-1 p-3.5 overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <DashboardTab
              profile={profile}
              symptom={symptom}
              onSymptomChange={setSymptom}
              meals={meals}
              onAddQuickMeal={handleAddMeal}
              onNavigateToChat={() => setActiveTab('chat')}
              onNavigateToEmergency={() => setActiveTab('emergency')}
            />
          )}

          {activeTab === 'chat' && (
            <MealChatTab
              profile={profile}
              symptom={symptom}
              remainingBudget={remainingBudget}
              onAddMealToLog={handleAddMeal}
            />
          )}

          {activeTab === 'emergency' && (
            <EmergencyTriageTab
              profile={profile}
              symptom={symptom}
              onSymptomSelect={setSymptom}
            />
          )}
        </main>

        {/* Bottom Tab Bar Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-6 py-2 flex justify-around items-center">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'dashboard'
                ? 'text-brand-600 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px]">Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'chat'
                ? 'text-brand-600 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <div className="relative">
              <MessageSquareText className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-brand-500 animate-ping" />
            </div>
            <span className="text-[10px]">Asisten Gizi</span>
          </button>

          <button
            onClick={() => setActiveTab('emergency')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'emergency'
                ? 'text-rose-600 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <HeartPulse className="w-5 h-5" />
            <span className="text-[10px]">P3K & Triage</span>
          </button>

          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600"
          >
            <User className="w-5 h-5" />
            <span className="text-[10px]">Profil Kos</span>
          </button>
        </nav>

        {/* Profile & Setting Modal */}
        <ProfileModal
          profile={profile}
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          onSave={setProfile}
        />
      </div>
    </div>
  );
}
