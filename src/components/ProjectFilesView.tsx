import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { PROJECT_SOURCE_FILES } from '../data/projectKitContent';
import { ItineraryResult } from '../lib/itineraryEngine';

interface ProjectFilesViewProps {
  activeResult: ItineraryResult | null;
}

export const ProjectFilesView: React.FC<ProjectFilesViewProps> = ({
  activeResult,
}) => {
  const [selectedPath, setSelectedPath] = useState<string>(
    PROJECT_SOURCE_FILES[4].path // Default to TripCraftServer.java
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [showApiJson, setShowApiJson] = useState<boolean>(false);

  const selectedFile =
    PROJECT_SOURCE_FILES.find((f) => f.path === selectedPath) ??
    PROJECT_SOURCE_FILES[0];

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPath(label);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.split('/').pop() || 'file.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const sampleJson = activeResult
    ? JSON.stringify(
        {
          city: activeResult.city,
          interest: activeResult.interest,
          totalBudget: activeResult.totalBudget,
          totalCost: activeResult.totalCost,
          remainingBudget: activeResult.remainingBudget,
          availableHours: activeResult.availableHours,
          utilizedHours: activeResult.utilizedHours,
          schedule: activeResult.schedule.map((s) => ({
            name: s.name,
            category: s.category,
            cost: s.cost,
            rating: s.rating,
            hours: s.hours,
            zone: s.zone,
            valueScore: s.valueScore,
            startTime: s.startTime,
            endTime: s.endTime,
            travelBufferMinutes: s.travelBufferMinutes,
          })),
        },
        null,
        2
      )
    : '{}';

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            TripCraft Project Files
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete error-free Java (JDK 17/21), CSV dataset, and standalone HTML/CSS/JS source files matching the exact TripCraft/ folder hierarchy.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowApiJson((prev) => !prev)}
          className="self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          {showApiJson ? 'Hide /api/plan JSON' : 'Preview /api/plan JSON'}
        </button>
      </div>

      {showApiJson && activeResult && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Sample Response from GET /api/plan
              </h2>
              <p className="font-mono text-xs text-slate-500">
                /api/plan?city={activeResult.city}&amp;budget={activeResult.totalBudget}&amp;hours={activeResult.availableHours}&amp;interest={activeResult.interest}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(sampleJson, 'api-json')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {copiedPath === 'api-json' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-700" />
                  <span>Copied JSON</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
          <pre className="max-h-72 overflow-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
            {sampleJson}
          </pre>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* File Tree */}
        <aside className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
          <h2 className="px-2 pb-3 text-xs font-semibold text-slate-500">
            TripCraft/ Directory Structure
          </h2>
          <div className="space-y-1">
            {PROJECT_SOURCE_FILES.map((file) => {
              const isSelected = file.path === selectedFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-teal-50 text-teal-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <FileCode2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isSelected ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs font-semibold">
                      {file.path}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                      {file.summary}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Code Viewer */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <div className="font-mono text-sm font-semibold text-slate-900">
                TripCraft/{selectedFile.path}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {selectedFile.summary}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleCopy(selectedFile.content, selectedFile.path)
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                {copiedPath === selectedFile.path ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-teal-700" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleDownload(selectedFile.path, selectedFile.content)
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <pre className="max-h-[620px] overflow-auto bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-100">
            <code>{selectedFile.content}</code>
          </pre>
        </section>
      </div>
    </div>
  );
};
