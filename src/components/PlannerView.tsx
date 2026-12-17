import React, { useState } from 'react';
import { MapPin, Clock, Wallet, RotateCcw, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import {
  CITY_METADATA,
  CityName,
  TEST_CASE_PRESETS,
  TravelInterest,
} from '../data/placesData';
import {
  ItineraryResult,
  ScoredPlace,
  generateItinerary,
  loadPlacesByCityAndInterest,
} from '../lib/itineraryEngine';

interface PlannerViewProps {
  city: CityName;
  budgetInput: string;
  hoursInput: string;
  interest: TravelInterest;
  result: ItineraryResult | null;
  onUpdateInputs: (next: {
    city?: CityName;
    budgetInput?: string;
    hoursInput?: string;
    interest?: TravelInterest;
  }) => void;
  onGenerateResult: (result: ItineraryResult) => void;
}

const CITIES: CityName[] = ['Bengaluru', 'Mysuru', 'Mangaluru', 'Coorg'];
const INTERESTS: Array<{ value: TravelInterest; label: string }> = [
  { value: 'All', label: 'All Categories' },
  { value: 'Nature', label: 'Nature' },
  { value: 'Heritage', label: 'Heritage' },
  { value: 'Food', label: 'Food' },
  { value: 'Shopping', label: 'Shopping' },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  city,
  budgetInput,
  hoursInput,
  interest,
  result,
  onUpdateInputs,
  onGenerateResult,
}) => {
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [showScoringTable, setShowScoringTable] = useState<boolean>(false);
  const [imageFailed, setImageFailed] = useState<Record<string, boolean>>({});

  const activeCity = result ? result.city : city;
  const cityMeta = CITY_METADATA[activeCity];

  const handleValidateAndGenerate = (
    targetCity: CityName,
    targetBudgetStr: string,
    targetHoursStr: string,
    targetInterest: TravelInterest
  ) => {
    setErrorMessage('');

    const parsedBudget = Number(targetBudgetStr);
    const parsedHours = Number(targetHoursStr);

    if (!targetBudgetStr.trim() || Number.isNaN(parsedBudget)) {
      setErrorMessage('Please enter a valid numeric travel budget.');
      return;
    }
    if (parsedBudget < 0) {
      setErrorMessage('Travel budget cannot be negative. Enter ₹0 or higher.');
      return;
    }
    if (!targetHoursStr.trim() || Number.isNaN(parsedHours)) {
      setErrorMessage('Please enter valid available travel hours.');
      return;
    }
    if (parsedHours <= 0 || parsedHours > 24) {
      setErrorMessage('Available hours must be greater than 0 and at most 24 hours.');
      return;
    }

    const generated = generateItinerary(
      targetCity,
      parsedBudget,
      parsedHours,
      targetInterest
    );
    onGenerateResult(generated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleValidateAndGenerate(city, budgetInput, hoursInput, interest);
  };

  const handlePresetClick = (preset: (typeof TEST_CASE_PRESETS)[number]) => {
    onUpdateInputs({
      city: preset.city,
      budgetInput: String(preset.budget),
      hoursInput: String(preset.hours),
      interest: preset.interest,
    });
    handleValidateAndGenerate(
      preset.city,
      String(preset.budget),
      String(preset.hours),
      preset.interest
    );
  };

  const handleReset = () => {
    setErrorMessage('');
    onUpdateInputs({
      city: 'Bengaluru',
      budgetInput: '1000',
      hoursInput: '8',
      interest: 'All',
    });
    onGenerateResult(generateItinerary('Bengaluru', 1000, 8, 'All'));
  };

  const scoredCityPlaces: ScoredPlace[] = loadPlacesByCityAndInterest(
    activeCity,
    result ? result.interest : interest
  );

  // Group schedule by zone for crisp route blocks
  const groupedByZone: Array<{ zone: string; items: ItineraryResult['schedule'] }> = [];
  if (result) {
    for (const item of result.schedule) {
      const lastGroup = groupedByZone[groupedByZone.length - 1];
      if (lastGroup && lastGroup.zone === item.zone) {
        lastGroup.items.push(item);
      } else {
        groupedByZone.push({ zone: item.zone, items: [item] });
      }
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Configuration Sidebar */}
        <aside className="w-full shrink-0 rounded-xl border border-slate-200 bg-white p-6 lg:w-[336px]">
          <div className="mb-5 border-b border-slate-100 pb-4">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Plan Your Route
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Smart Budget &amp; Route Itinerary Planner
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="planner-city"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Destination City
              </label>
              <select
                id="planner-city"
                value={city}
                onChange={(e) =>
                  onUpdateInputs({ city: e.target.value as CityName })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="planner-budget"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Travel Budget (₹)
                </label>
                <input
                  id="planner-budget"
                  type="number"
                  min="0"
                  step="10"
                  value={budgetInput}
                  onChange={(e) =>
                    onUpdateInputs({ budgetInput: e.target.value })
                  }
                  placeholder="1000"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>

              <div>
                <label
                  htmlFor="planner-hours"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Available Hours
                </label>
                <input
                  id="planner-hours"
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={hoursInput}
                  onChange={(e) =>
                    onUpdateInputs({ hoursInput: e.target.value })
                  }
                  placeholder="8"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="planner-interest"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Travel Interest
              </label>
              <select
                id="planner-interest"
                value={interest}
                onChange={(e) =>
                  onUpdateInputs({ interest: e.target.value as TravelInterest })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              >
                {INTERESTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap"
              >
                Generate Schedule
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset to default Bengaluru route"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="sr-only">Reset</span>
              </button>
            </div>
          </form>

          {/* 5 Required Test Case Presets */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-semibold text-slate-500">
              Verification Test Cases
            </h2>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {TEST_CASE_PRESETS.map((preset) => {
                const isActive =
                  result?.city === preset.city &&
                  result?.totalBudget === preset.budget &&
                  result?.availableHours === preset.hours &&
                  result?.interest === preset.interest;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      isActive
                        ? 'border-teal-700 bg-teal-50/70 text-teal-900'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-semibold tabular-nums">{preset.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Itinerary Output */}
        <section className="min-w-0 flex-1 space-y-6" aria-live="polite">
          {/* City Hero Banner */}
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
            {!imageFailed[activeCity] ? (
              <img
                src={cityMeta.imagePath}
                alt={`${activeCity} landmark view`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImageFailed((prev) => ({ ...prev, [activeCity]: true }))
                }
                className="h-52 w-full object-cover sm:h-60"
              />
            ) : (
              <div className="flex h-52 w-full items-center justify-center bg-gradient-to-br from-slate-800 via-teal-900 to-slate-900 sm:h-60">
                <MapPin className="h-10 w-10 text-teal-200/60" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-6 text-white sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-teal-200">
                  Selected Destination · {cityMeta.highlights}
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl text-balance">
                  {activeCity} Day Itinerary
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-200">
                  {cityMeta.tagline}
                </p>
              </div>
              {result && (
                <div className="mt-3 text-left text-xs text-slate-200 sm:mt-0 sm:text-right">
                  <div>Start Time: 09:00 AM</div>
                  <div className="mt-0.5">
                    Interest Focus: {result.interest === 'All' ? 'All Categories' : result.interest}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4-Column Summary KPI Strip */}
          {result ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Total Estimated Cost</span>
                    <Wallet className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                    {formatInr(result.totalCost)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    Out of {formatInr(result.totalBudget)} budget
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Remaining Budget</span>
                    <Wallet className="h-3.5 w-3.5 text-teal-700" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-teal-700 tabular-nums">
                    {formatInr(result.remainingBudget)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Strictly within cap
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Hours Utilized</span>
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                    {result.utilizedHours}h / {result.availableHours}h
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Includes 15m travel buffers
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Route Coverage</span>
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                    {result.schedule.length} {result.schedule.length === 1 ? 'Stop' : 'Stops'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    Across {groupedByZone.length} {groupedByZone.length === 1 ? 'zone' : 'zones'}
                  </p>
                </div>
              </div>

              {/* Itinerary Schedule List or No-Match Empty State */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Hour-by-Hour Route Schedule
                    </h3>
                    <p className="text-xs text-slate-500">
                      Grouped by geographical zone to minimize transit · Prioritized by value score
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowScoringTable((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    <span>{showScoringTable ? 'Hide Value Scores' : 'Inspect Value Scores'}</span>
                    {showScoringTable ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {result.schedule.length === 0 ? (
                  <div className="py-12 text-center">
                    <h4 className="text-base font-semibold text-slate-900">
                      No Places Match Your Selected Conditions
                    </h4>
                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                      No tourist places in {result.city} fit within {formatInr(result.totalBudget)} and{' '}
                      {result.availableHours} hours. Try increasing your available hours or budget, or
                      switching Travel Interest to All Categories.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-6">
                    {groupedByZone.map((group) => (
                      <div key={group.zone}>
                        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                          <h4 className="text-sm font-semibold text-teal-800">
                            {group.zone} Zone
                          </h4>
                          <span className="text-xs text-slate-500 tabular-nums">
                            {group.items.length}{' '}
                            {group.items.length === 1 ? 'attraction' : 'attractions'}
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100">
                          {group.items.map((stop) => (
                            <div key={stop.name}>
                              {stop.travelBufferMinutes > 0 && (
                                <div className="flex items-center gap-3 py-2 text-xs text-slate-500">
                                  <span className="font-mono tabular-nums text-slate-400">
                                    +{stop.travelBufferMinutes}m
                                  </span>
                                  <span>
                                    Travel buffer to {stop.name} ({stop.zone})
                                  </span>
                                </div>
                              )}

                              <div className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                  <div className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                                    {stop.startTime} – {stop.endTime}
                                  </div>
                                  <h5 className="mt-0.5 text-base font-semibold text-slate-900">
                                    {stop.name}
                                  </h5>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                                    <span>{stop.category}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{stop.zone}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">Rating {stop.rating}/5</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">{stop.hours}h visit</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">Score {stop.valueScore}</span>
                                  </div>
                                </div>

                                <div className="shrink-0 text-left sm:text-right">
                                  <div className="text-base font-bold text-slate-900 tabular-nums">
                                    {stop.cost === 0 ? 'Free Entry' : formatInr(stop.cost)}
                                  </div>
                                  <div className="text-xs text-slate-500">
                                    Estimated entry/spend
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {showScoringTable && (
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <h4 className="text-sm font-semibold text-slate-900">
                        {activeCity} Attraction Value Scores
                      </h4>
                      <span className="font-mono text-xs text-slate-500">
                        score = (rating × 10) / max(cost, 1) + (match ? 5 : 0)
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2 pr-4 font-medium">Place</th>
                            <th className="py-2 pr-4 font-medium">Category</th>
                            <th className="py-2 pr-4 font-medium">Zone</th>
                            <th className="py-2 pr-4 text-right font-medium">Cost</th>
                            <th className="py-2 pr-4 text-right font-medium">Rating</th>
                            <th className="py-2 pr-4 text-right font-medium">Hours</th>
                            <th className="py-2 text-right font-medium">Value Score</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {scoredCityPlaces.map((place) => {
                            const selected = result.schedule.some(
                              (s) => s.name === place.name
                            );
                            return (
                              <tr
                                key={place.name}
                                className={selected ? 'bg-teal-50/40' : ''}
                              >
                                <td className="py-2 pr-4 font-medium text-slate-900">
                                  {place.name}
                                  {selected && (
                                    <span className="ml-2 text-[11px] font-normal text-teal-700">
                                      (Scheduled)
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 pr-4 text-slate-600">{place.category}</td>
                                <td className="py-2 pr-4 text-slate-600">{place.zone}</td>
                                <td className="py-2 pr-4 text-right text-slate-700 tabular-nums">
                                  {place.cost === 0 ? '₹0' : formatInr(place.cost)}
                                </td>
                                <td className="py-2 pr-4 text-right text-slate-700 tabular-nums">
                                  {place.rating.toFixed(1)}
                                </td>
                                <td className="py-2 pr-4 text-right text-slate-700 tabular-nums">
                                  {place.hours}h
                                </td>
                                <td className="py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                                  {place.valueScore.toFixed(2)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="text-base font-semibold text-slate-900">
                Ready to Build Your Route
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                Select a destination, budget, and hours on the left, then click Generate Schedule.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
