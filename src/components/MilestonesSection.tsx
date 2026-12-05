import React, { useState, useEffect } from 'react';
import { MILESTONES } from '../data/milestones';
import { TabType } from '../types';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  ShieldAlert,
  Play,
} from 'lucide-react';

interface MilestonesSectionProps {
  onNavigate: (tab: TabType) => void;
  onLaunchSimulatorWithScenario?: (scenarioName: string) => void;
}

const STORAGE_KEY_ACTIVE_MILESTONE = 'support_buddy_active_milestone';
const STORAGE_KEY_COMPLETED_MILESTONES = 'support_buddy_completed_milestones';

const MILESTONE_SCENARIO_MAP: Record<number, { tcId: string; label: string }> = {
  2: { tcId: 'TC-01', label: 'Test Welcome & Menu (TC-01)' },
  3: { tcId: 'TC-02', label: 'Test Store Hours (TC-02)' },
  4: { tcId: 'TC-03', label: 'Test Order Lookup (TC-03)' },
  5: { tcId: 'TC-09', label: 'Test 3-Strike Fallback (TC-09)' },
  6: { tcId: 'TC-11', label: 'Test Agent Offline (TC-11)' },
  7: { tcId: 'TC-14', label: 'Test End Chat & CSAT (TC-14)' },
};

export const MilestonesSection: React.FC<MilestonesSectionProps> = ({
  onNavigate,
  onLaunchSimulatorWithScenario,
}) => {
  const [activeMilestoneId, setActiveMilestoneId] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_MILESTONE);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (MILESTONES.some((m) => m.id === parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return 1;
  });

  const [completedMilestones, setCompletedMilestones] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COMPLETED_MILESTONES);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_MILESTONE, String(activeMilestoneId));
    } catch {
      // ignore storage errors
    }
  }, [activeMilestoneId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COMPLETED_MILESTONES, JSON.stringify(completedMilestones));
    } catch {
      // ignore storage errors
    }
  }, [completedMilestones]);

  const toggleComplete = (id: number) => {
    setCompletedMilestones((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const activeMilestone = MILESTONES.find((m) => m.id === activeMilestoneId) || MILESTONES[0];
  const totalCompleted = Object.values(completedMilestones).filter(Boolean).length;
  const scenarioLink = MILESTONE_SCENARIO_MAP[activeMilestone.id];

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="mb-6 bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 mb-1">
            <span>Implementation Road Map</span>
            <span aria-hidden="true">·</span>
            <span>Native Configuration First (No Custom Code)</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Support Buddy Einstein Bot — 7 Guided Milestones
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Follow these verified Salesforce configuration steps. Each milestone defines the dialogs, variables, rules, validation checks, and troubleshooting remedies.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div className="text-right">
            <div className="text-xs text-slate-600 font-medium">Milestone Progress</div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">
              {totalCompleted} / {MILESTONES.length}
            </div>
          </div>
          <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${(totalCompleted / MILESTONES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar Navigator + Detail Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Navigator (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 px-2 mb-2">
            Milestones Breakdown
          </div>
          {MILESTONES.map((m) => {
            const isSelected = m.id === activeMilestoneId;
            const isDone = !!completedMilestones[m.id];

            return (
              <div
                key={m.id}
                className={`w-full rounded-xl border transition-all flex items-start gap-2 p-2 ${
                  isSelected
                    ? 'bg-blue-50/60 border-blue-500 text-slate-900 shadow-xs'
                    : 'bg-white hover:bg-slate-50/80 border-slate-200 text-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleComplete(m.id)}
                  aria-label={isDone ? `Mark Milestone ${m.id} incomplete` : `Mark Milestone ${m.id} complete`}
                  aria-pressed={isDone}
                  className="mt-1 p-1 rounded-md shrink-0 text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMilestoneId(m.id)}
                  className="flex-1 min-w-0 text-left py-1 pr-1.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none rounded-md"
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-xs font-medium text-slate-600 truncate">{m.badge}</span>
                    <span className="text-[11px] font-mono text-slate-500">M{m.id}</span>
                  </div>
                  <h3 className="text-xs font-semibold text-slate-900 leading-snug line-clamp-1">
                    {m.title.replace(`Milestone ${m.id}: `, '')}
                  </h3>
                </button>
              </div>
            );
          })}

          {/* Quick link to Simulator */}
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <h4 className="text-xs font-semibold text-slate-900 mb-1">Testing This in Action?</h4>
            <p className="text-xs text-slate-600 mb-3">
              You can test the exact bot behavior described in these milestones in our interactive simulator right now.
            </p>
            <button
              onClick={() => {
                if (scenarioLink && onLaunchSimulatorWithScenario) {
                  onLaunchSimulatorWithScenario(scenarioLink.tcId);
                } else {
                  onNavigate('simulator');
                }
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{scenarioLink ? scenarioLink.label : 'Launch Simulator'}</span>
            </button>
          </div>
        </div>

        {/* Right Detail Pane (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Milestone Header Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {activeMilestone.badge}
              </span>
              <div className="flex items-center gap-2">
                {scenarioLink && onLaunchSimulatorWithScenario && (
                  <button
                    onClick={() => onLaunchSimulatorWithScenario(scenarioLink.tcId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Test in Simulator</span>
                  </button>
                )}
                <button
                  onClick={() => toggleComplete(activeMilestone.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    completedMilestones[activeMilestone.id]
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {completedMilestones[activeMilestone.id] ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Completed</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5 text-slate-400" />
                      <span>Mark as Done</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mb-2">{activeMilestone.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">{activeMilestone.objective}</p>

            {/* Dialogs and Variables Chips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <span className="font-semibold text-slate-700">Dialogs Involved:</span>
                <div className="text-slate-600 mt-0.5 flex flex-wrap gap-1">
                  {activeMilestone.dialogsInvolved.map((d, i) => (
                    <span key={i} className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px] font-mono">
                      {d}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Variables / Entities:</span>
                <div className="text-slate-600 mt-0.5 flex flex-wrap gap-1">
                  {activeMilestone.variablesUsed.map((v, i) => (
                    <span key={i} className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px] font-mono">
                      {v}
                    </span>
                  ))}
                  {activeMilestone.entitiesUsed?.map((e, i) => (
                    <span key={i} className="bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded text-[11px] font-mono">
                      {e}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Numbered Setup Steps */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span>Numbered Setup Steps</span>
              <span className="text-xs font-normal text-slate-500">
                ({activeMilestone.steps.length} sequential tasks)
              </span>
            </h3>

            <div className="space-y-4">
              {activeMilestone.steps.map((st) => (
                <div
                  key={st.stepNumber}
                  className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 hover:bg-white transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {st.stepNumber}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900">{st.title}</h4>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 font-mono bg-white p-2 rounded border border-slate-200 mb-2">
                    Path: {st.salesforcePath}
                  </div>

                  <ul className="space-y-1.5 text-xs text-slate-700 pl-4 list-disc">
                    {st.instructions.map((inst, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {inst}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Expected Result Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Expected Result</span>
            </h3>
            <p className="text-xs text-slate-700 bg-emerald-50/70 border border-emerald-200 p-3.5 rounded-lg leading-relaxed">
              {activeMilestone.expectedResult}
            </p>
          </div>

          {/* Verification & Troubleshooting Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>Verification &amp; Troubleshooting</span>
            </h3>

            {/* How to verify */}
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-slate-800 mb-1.5">How to Verify:</h4>
              <ul className="space-y-1 text-xs text-slate-600 pl-4 list-disc">
                {activeMilestone.verificationAndTroubleshooting.howToVerify.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </div>

            {/* Common Errors & Fixes */}
            <div>
              <h4 className="text-xs font-semibold text-slate-800 mb-1.5">Common Pitfalls &amp; Fixes:</h4>
              <div className="space-y-2">
                {activeMilestone.verificationAndTroubleshooting.commonErrors.map((err, i) => (
                  <div key={i} className="text-xs p-3 bg-amber-50/60 border border-amber-200 rounded-lg">
                    <div className="font-semibold text-amber-900">Issue: {err.error}</div>
                    <div className="text-amber-800 mt-1">Resolution: {err.solution}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Completion Checkpoint */}
          <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
                  Completion Checkpoint
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {activeMilestone.checkpointQuestion}
                </p>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <button
                onClick={() => toggleComplete(activeMilestone.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  completedMilestones[activeMilestone.id]
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {completedMilestones[activeMilestone.id] ? 'Checkpoint Confirmed ✓' : 'Confirm & Mark Done'}
              </button>
              {activeMilestone.id < MILESTONES.length && (
                <button
                  onClick={() => setActiveMilestoneId(activeMilestone.id + 1)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Next Milestone →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
