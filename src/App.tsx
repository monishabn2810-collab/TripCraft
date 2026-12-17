import { useState } from 'react';
import { CityName, TravelInterest } from './data/placesData';
import { ItineraryResult, generateItinerary } from './lib/itineraryEngine';
import { PlannerView } from './components/PlannerView';
import { ProjectFilesView } from './components/ProjectFilesView';
import { SetupGuideView } from './components/SetupGuideView';
import { ReportAndVivaView } from './components/ReportAndVivaView';

type ActiveTab = 'planner' | 'files' | 'setup' | 'report';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('planner');
  const [city, setCity] = useState<CityName>('Bengaluru');
  const [budgetInput, setBudgetInput] = useState<string>('1000');
  const [hoursInput, setHoursInput] = useState<string>('8');
  const [interest, setInterest] = useState<TravelInterest>('All');
  const [result, setResult] = useState<ItineraryResult | null>(() =>
    generateItinerary('Bengaluru', 1000, 8, 'All')
  );

  const handleUpdateInputs = (next: {
    city?: CityName;
    budgetInput?: string;
    hoursInput?: string;
    interest?: TravelInterest;
  }) => {
    if (next.city !== undefined) setCity(next.city);
    if (next.budgetInput !== undefined) setBudgetInput(next.budgetInput);
    if (next.hoursInput !== undefined) setHoursInput(next.hoursInput);
    if (next.interest !== undefined) setInterest(next.interest);
  };

  const handleQuickDemo = () => {
    setCity('Mysuru');
    setBudgetInput('1500');
    setHoursInput('6');
    setInterest('Heritage');
    setResult(generateItinerary('Mysuru', 1500, 6, 'Heritage'));
    setActiveTab('planner');
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'planner', label: 'Planner' },
    { id: 'files', label: 'Source Files' },
    { id: 'setup', label: 'Setup & Deploy' },
    { id: 'report', label: 'Report & Viva' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            TripCraft
          </button>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 overflow-x-auto sm:gap-7"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-teal-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleQuickDemo}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Try Mysuru Demo
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'planner' && (
          <PlannerView
            city={city}
            budgetInput={budgetInput}
            hoursInput={hoursInput}
            interest={interest}
            result={result}
            onUpdateInputs={handleUpdateInputs}
            onGenerateResult={setResult}
          />
        )}
        {activeTab === 'files' && <ProjectFilesView activeResult={result} />}
        {activeTab === 'setup' && <SetupGuideView />}
        {activeTab === 'report' && <ReportAndVivaView />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>TripCraft · Smart Budget &amp; Route Itinerary Planner</span>
          <span>Bengaluru · Mysuru · Mangaluru · Coorg</span>
        </div>
      </footer>
    </div>
  );
}
