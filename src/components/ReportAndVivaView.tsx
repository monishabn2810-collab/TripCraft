import React from 'react';
import {
  PROJECT_DOCUMENTATION_SECTIONS,
  VIVA_QUESTIONS,
} from '../data/projectKitContent';
import { TEST_CASE_PRESETS } from '../data/placesData';
import { generateItinerary } from '../lib/itineraryEngine';
import { formatInr } from './PlannerView';

export const ReportAndVivaView: React.FC = () => {
  const verifiedTestResults = TEST_CASE_PRESETS.map((preset) => {
    const result = generateItinerary(
      preset.city,
      preset.budget,
      preset.hours,
      preset.interest
    );
    const budgetOk = result.totalCost <= result.totalBudget;
    const hoursOk = result.utilizedHours <= result.availableHours;
    return {
      preset,
      result,
      passed: budgetOk && hoursOk,
    };
  });

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900">
          Mini-Project Documentation, Test Verification &amp; Viva Prep
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Complete college report sections, live verification of all five test cases, solo 2-minute presentation script, and 20 viva questions with answers.
        </p>
      </div>

      {/* Live 5 Test Cases Verification Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Automated Verification of the 5 Required Test Cases
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Executed directly by the TripCraft scheduling engine confirming zero budget or time overruns.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Test Case</th>
                <th className="py-2.5 pr-4 font-semibold">Inputs</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Stops</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Total Cost</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Remaining</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Utilized Time</th>
                <th className="py-2.5 text-right font-semibold">Constraint Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {verifiedTestResults.map(({ preset, result, passed }, index) => (
                <tr key={preset.id}>
                  <td className="py-3 pr-4 font-medium text-slate-900">
                    Case {index + 1}: {preset.city}
                  </td>
                  <td className="py-3 pr-4 text-slate-600 tabular-nums">
                    {formatInr(preset.budget)} · {preset.hours}h · {preset.interest}
                  </td>
                  <td className="py-3 pr-4 text-right text-slate-800 tabular-nums">
                    {result.schedule.length}
                  </td>
                  <td className="py-3 pr-4 text-right font-medium text-slate-900 tabular-nums">
                    {formatInr(result.totalCost)}
                  </td>
                  <td className="py-3 pr-4 text-right text-teal-700 font-medium tabular-nums">
                    {formatInr(result.remainingBudget)}
                  </td>
                  <td className="py-3 pr-4 text-right text-slate-800 tabular-nums">
                    {result.utilizedHours}h / {result.availableHours}h
                  </td>
                  <td className="py-3 text-right font-semibold text-emerald-700">
                    {passed ? 'PASS (Within Limits)' : 'FAIL'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2-Minute Solo Demo Script */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          2-Minute Solo Project Demonstration Script
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-slate-700">
          <p>
            <strong>0:00–0:25 (Problem &amp; Goal):</strong> "Good morning. My project is <em>TripCraft – Smart Budget &amp; Route Itinerary Planner</em>. When planning a one-day city trip, travelers usually struggle to balance ticket costs, opening durations, and travel distances. TripCraft solves this by automatically generating an hour-by-hour day schedule that strictly stays within the user’s budget and available hours."
          </p>
          <p>
            <strong>0:25–0:55 (Architecture &amp; Java Backend):</strong> "I built the backend using Core Java 17/21 and the built-in <span className="font-mono text-xs">com.sun.net.httpserver.HttpServer</span> on port 8080 without external frameworks. Attraction data is stored in <span className="font-mono text-xs">data/places.csv</span> covering 35 places across Bengaluru, Mysuru, Mangaluru, and Coorg. <span className="font-mono text-xs">PlaceRepository.java</span> filters by city, scores each place using <span className="font-mono text-xs">(rating * 10) / max(cost, 1)</span> plus a +5 bonus for matching travel interest, and <span className="font-mono text-xs">ItineraryEngine.java</span> groups stops by geographical zone starting at 09:00 AM with 15-minute travel buffers."
          </p>
          <p>
            <strong>0:55–1:40 (Live Demo):</strong> "Let me demonstrate live. I select Mysuru, set a ₹1,500 budget and 6 hours with Heritage interest, and click Generate Schedule. The frontend calls <span className="font-mono text-xs">/api/plan</span> and receives JSON showing Central Zone stops grouped together first, exact time slots from 09:00 AM, total cost, remaining budget, and utilized hours. Next, testing a strict ₹20, 3-hour budget proves the engine never exceeds either constraint."
          </p>
          <p>
            <strong>1:40–2:00 (Closing):</strong> "The codebase is version-controlled on GitHub and the frontend is deployed on Vercel. Thank you—I am ready for your questions."
          </p>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Evaluator Follow-Up Questions to Expect
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            <li>Why did you avoid Spring Boot and external JSON libraries? (Minimal footprint, pure JDK HttpServer mastery, zero dependency conflicts.)</li>
            <li>Show how changing the CSV file updates the itinerary without recompiling Java. (PlaceRepository reads <span className="font-mono text-xs">places.csv</span> dynamically per request.)</li>
            <li>What happens if a user requests 0.5 hours or enters invalid text? (Returns HTTP 400 JSON error cleanly without crashing.)</li>
          </ul>
        </div>
      </section>

      {/* College Mini-Project Report Sections */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900">
          College Mini-Project Report Documentation
        </h2>
        <div className="divide-y divide-slate-100">
          {PROJECT_DOCUMENTATION_SECTIONS.map((sec) => (
            <div key={sec.title} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-sm font-bold text-slate-900">{sec.title}</h3>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 20 Viva Questions */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          20 Important Viva Questions &amp; Answers
        </h2>
        <div className="divide-y divide-slate-100">
          {VIVA_QUESTIONS.map((item) => (
            <div key={item.q} className="py-3.5 first:pt-0 last:pb-0">
              <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
