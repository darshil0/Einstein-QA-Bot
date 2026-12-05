import React, { useState, useEffect } from 'react';
import { DISCOVERY_QUESTIONS } from '../data/discoveryQuestions';
import { TabType } from '../types';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Check,
  RotateCcw,
  Copy,
  Info,
} from 'lucide-react';

interface DiscoverySectionProps {
  onNavigate: (tab: TabType) => void;
}

const STORAGE_KEY_ANSWERS = 'support_buddy_discovery_answers';
const STORAGE_KEY_STEP = 'support_buddy_discovery_step';

const DEFAULT_ANSWERS: Record<string, string> = {
  edition: 'standard_playground',
  permissions: 'admin_unsure_service',
  omniChannel: 'omni_partial',
  deploymentChannel: 'preview_only',
  agentPresence: 'agent_partial',
};

export const DiscoverySection: React.FC<DiscoverySectionProps> = ({ onNavigate }) => {
  // Step index: 0 to 4 (for the 5 questions), 5 for summary
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STEP);
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= DISCOVERY_QUESTIONS.length) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 0;
  });
  const [isGuidedMode, setIsGuidedMode] = useState<boolean>(true);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  // User selections
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ANSWERS);
      if (saved) {
        return { ...DEFAULT_ANSWERS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_ANSWERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ANSWERS, JSON.stringify(answers));
    } catch {
      // ignore storage errors
    }
  }, [answers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STEP, String(currentStepIndex));
    } catch {
      // ignore storage errors
    }
  }, [currentStepIndex]);

  const totalQuestions = DISCOVERY_QUESTIONS.length;
  const currentQuestion = DISCOVERY_QUESTIONS[currentStepIndex] || DISCOVERY_QUESTIONS[0];

  const handleSelect = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  // Evaluation of all 5 checks
  const evaluatedResults = DISCOVERY_QUESTIONS.map((q, idx) => {
    const selectedValue = answers[q.id];
    const option = q.options.find((opt) => opt.value === selectedValue) || q.options[0];
    return {
      stepNumber: idx + 1,
      question: q,
      selectedOption: option,
      isReady: option.isReady,
      blockerNotes: option.blockerNotes,
    };
  });

  const readyCount = evaluatedResults.filter((r) => r.isReady).length;
  const hasBlockers = evaluatedResults.some((r) => !r.isReady);
  const completionPercent = Math.round(((currentStepIndex + 1) / totalQuestions) * 100);

  const handleNext = () => {
    if (currentStepIndex < totalQuestions - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setCurrentStepIndex(totalQuestions); // Go to summary
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setAnswers(DEFAULT_ANSWERS);
  };

  const handleCopyReport = () => {
    const lines = [
      `# Salesforce Einstein Bots Environment Readiness Report`,
      `Generated: ${new Date().toLocaleDateString()}`,
      `Readiness Score: ${readyCount} / ${totalQuestions} Prerequisites Met`,
      `Overall Verdict: ${hasBlockers ? 'Prerequisite Gaps Detected (Simulation Recommended)' : 'Environment Fully Provisioned for Native Setup'}`,
      '',
      '## Detailed Checks:',
      ...evaluatedResults.map(
        (r) =>
          `[${r.isReady ? 'READY' : 'BLOCKER'}] Step ${r.stepNumber}: ${r.question.category}\n` +
          `- Question: ${r.question.question}\n` +
          `- Selection: ${r.selectedOption.label}\n` +
          (r.blockerNotes ? `- Action Note: ${r.blockerNotes}\n` : '') +
          `- Verified Reference: ${r.question.officialCitation}\n`
      ),
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  const isSummaryStep = currentStepIndex >= totalQuestions;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      {/* Top Banner */}
      <div className="mb-6 bg-slate-900 text-white rounded-xl p-6 shadow-sm border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-blue-400 mb-1">
              <span>Salesforce Einstein Bots Mentor</span>
              <span aria-hidden="true">·</span>
              <span>Prerequisites Verification Wizard</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
              Essential Prerequisite Questionnaire
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Before configuring Support Buddy, let's systematically verify your Salesforce edition, licenses, user permissions, Omni-Channel routing, and agent presence.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Mode switch: Guided vs Overview */}
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-lg p-1 flex items-center text-xs">
              <button
                onClick={() => {
                  setIsGuidedMode(true);
                  if (isSummaryStep) setCurrentStepIndex(0);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  isGuidedMode && !isSummaryStep
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Guided Wizard
              </button>
              <button
                onClick={() => setIsGuidedMode(false)}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  !isGuidedMode
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All Checks View
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* State-Based Progress Indicator Bar */}
      <div className="mb-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Prerequisite Completion Progress
            </span>
            <span className="text-xs font-mono text-slate-500">
              ({isSummaryStep ? 'Summary' : `Check ${currentStepIndex + 1} of ${totalQuestions}`})
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-600">
              Org Readiness:{' '}
              <strong className={hasBlockers ? 'text-amber-600' : 'text-emerald-600'}>
                {readyCount} of {totalQuestions} Verified
              </strong>
            </span>
            <button
              onClick={handleReset}
              className="text-slate-500 hover:text-slate-800 transition-colors p-1.5 rounded-md hover:bg-slate-100 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
              title="Reset Questionnaire Answers"
              aria-label="Reset questionnaire answers"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Progress bar line */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4 border border-slate-200/60">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: isSummaryStep ? '100%' : `${completionPercent}%` }}
          />
        </div>

        {/* 5-Step Stepper Navigation Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {evaluatedResults.map((step, idx) => {
            const isActive = currentStepIndex === idx && !isSummaryStep;

            return (
              <button
                key={step.question.id}
                onClick={() => {
                  setCurrentStepIndex(idx);
                  setIsGuidedMode(true);
                }}
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex items-center justify-between gap-2 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/70 shadow-xs ring-1 ring-blue-500'
                    : 'border-slate-200 bg-slate-50/40 hover:bg-slate-100/70'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-mono text-slate-600">Step {step.stepNumber}</span>
                  </div>
                  <div className="text-xs font-medium text-slate-800 truncate">
                    {step.question.category.split('&')[0]}
                  </div>
                </div>

                <div className="shrink-0">
                  {step.isReady ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* GUIDED MODE: Step-by-Step Card */}
      {isGuidedMode && !isSummaryStep && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
          {/* Step Category & Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                Check {currentStepIndex + 1} of {totalQuestions}: {currentQuestion.category}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              {evaluatedResults[currentStepIndex].isReady ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <Check className="w-3.5 h-3.5" /> Condition Met
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  <AlertTriangle className="w-3.5 h-3.5" /> Action Needed / Blocker
                </span>
              )}
            </div>
          </div>

          {/* Question Text */}
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {currentQuestion.question}
            </h2>

            {/* Architecture Explanation */}
            <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 flex items-start gap-2.5 leading-relaxed">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <strong>Why this is essential for a QA engineer:</strong> {currentQuestion.whyItMatters}
              </div>
            </div>
          </div>

          {/* Radio Choices */}
          <div className="space-y-2.5">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider block">
              Select Your Environment State:
            </span>
            {currentQuestion.options.map((opt) => {
              const isSelected = answers[currentQuestion.id] === opt.value;

              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/40 text-slate-900 ring-1 ring-blue-500'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name={currentQuestion.id}
                    value={opt.value}
                    checked={isSelected}
                    onChange={() => handleSelect(currentQuestion.id, opt.value)}
                    className="mt-1 text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 text-xs leading-relaxed">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 text-xs sm:text-sm">
                        {opt.label}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                          opt.isReady
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {opt.isReady ? 'Ready' : 'Requires Setup'}
                      </span>
                    </div>

                    {opt.blockerNotes && isSelected && (
                      <div className="mt-2.5 p-2.5 bg-amber-50/80 border border-amber-200 rounded-lg text-amber-900 text-[11px] leading-relaxed">
                        <strong>Troubleshooting Guidance:</strong> {opt.blockerNotes}
                      </div>
                    )}
                  </div>
                </label>
              );
            })}
          </div>

          {/* Documentation Source Citation */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>Official Reference: {currentQuestion.officialCitation}</span>
            </div>
          </div>

          {/* Stepper Footer Controls */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              onClick={handlePrev}
              disabled={currentStepIndex === 0}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                currentStepIndex === 0
                  ? 'border-slate-200 text-slate-400 cursor-not-allowed bg-slate-50'
                  : 'border-slate-300 text-slate-700 bg-white hover:bg-slate-50'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Check</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStepIndex(totalQuestions)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Skip to Summary
              </button>

              <button
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <span>{currentStepIndex === totalQuestions - 1 ? 'View Audit Summary' : 'Next Check'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUMMARY STEP (Shown upon completing step 5 or skipping to summary) */}
      {isGuidedMode && isSummaryStep && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Prerequisite Assessment Complete
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                Salesforce Environment Readiness Verdict
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStepIndex(0)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Wizard</span>
              </button>
              <button
                onClick={handleCopyReport}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
              >
                {copiedReport ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedReport ? 'Copied Report!' : 'Copy QA Report'}</span>
              </button>
            </div>
          </div>

          {/* Verdict Banner */}
          {hasBlockers ? (
            <div className="p-5 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-amber-950">
                    Gaps Detected ({readyCount}/5 Ready) — Zero-Risk Virtual Simulation Recommended
                  </h3>
                  <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                    Your environment is missing key prerequisites (such as live Omni-Channel routing queues or an active Service Cloud presence status). Attempting to deploy straight to a live Salesforce org right now would result in dialog transfer failures.
                  </p>
                  <p className="text-xs text-amber-800 mt-2 font-medium">
                    Recommended Next Step: Use our <strong>Interactive Support Buddy Simulator</strong> and <strong>QA Test Matrix</strong> to test the entire conversation tree with synthetic orders, or follow our <strong>Milestone Setup Guides</strong> to configure the missing Salesforce components.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-emerald-950">
                    All Prerequisites Verified (5/5 Ready) — Ready for Native Configuration
                  </h3>
                  <p className="text-xs text-emerald-900 mt-1 leading-relaxed">
                    Your environment meets all licenses, user permissions, Omni-Channel configurations, and presence status requirements. You can proceed directly to Milestone 1 to build Support Buddy natively in Salesforce!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Checklist Summary Cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Itemized Prerequisite Verification:
            </h4>
            <div className="grid grid-cols-1 gap-2.5">
              {evaluatedResults.map((res) => (
                <div
                  key={res.question.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    {res.isReady ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Step {res.stepNumber}: {res.question.category}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {res.selectedOption.label}
                      </div>
                      {res.blockerNotes && (
                        <div className="text-[11px] text-amber-800 mt-1 bg-amber-50 p-1.5 rounded border border-amber-200/80">
                          {res.blockerNotes}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCurrentStepIndex(res.stepNumber - 1);
                      setIsGuidedMode(true);
                    }}
                    className="self-end sm:self-center text-[11px] font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    Edit Check
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              Ready to begin? Choose your path:
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => onNavigate('simulator')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <span>Launch Bot Simulator</span>
              </button>
              <button
                onClick={() => onNavigate('milestones')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <span>Begin Milestone 1 Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALL CHECKS OVERVIEW MODE */}
      {!isGuidedMode && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-slate-100 p-3 rounded-lg border border-slate-200 text-xs">
            <span className="font-semibold text-slate-700">
              Viewing all 5 prerequisite checks simultaneously. Click any option to adjust your environment audit.
            </span>
            <button
              onClick={() => {
                setIsGuidedMode(true);
                setCurrentStepIndex(0);
              }}
              className="text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              Switch back to Step-by-Step Wizard
            </button>
          </div>

          <div className="space-y-6">
            {DISCOVERY_QUESTIONS.map((q, idx) => {
              const selectedVal = answers[q.id];
              const activeOption = q.options.find((o) => o.value === selectedVal);
              const isReady = activeOption?.isReady ?? false;

              return (
                <div
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Step {idx + 1}: {q.category}
                      </span>
                      <h3 className="text-base font-semibold text-slate-900 mt-0.5">{q.question}</h3>
                    </div>
                    <div className="shrink-0">
                      {isReady ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5" /> Action Needed
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4 leading-relaxed">
                    <strong>Why this is essential:</strong> {q.whyItMatters}
                  </p>

                  <div className="space-y-2 mb-4">
                    {q.options.map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          selectedVal === opt.value
                            ? 'border-blue-600 bg-blue-50/50 text-slate-900'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`all_${q.id}`}
                          value={opt.value}
                          checked={selectedVal === opt.value}
                          onChange={() => handleSelect(q.id, opt.value)}
                          className="mt-1 text-blue-600 focus:ring-blue-500 shrink-0"
                        />
                        <div className="text-xs leading-relaxed">
                          <span className="font-medium text-slate-900">{opt.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {activeOption?.blockerNotes && (
                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-800 mb-3">
                      <strong>Environment Action Note:</strong> {activeOption.blockerNotes}
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>Verified Source: {q.officialCitation}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReport ? 'Copied Report!' : 'Copy QA Environment Report'}</span>
            </button>

            <button
              onClick={() => onNavigate('milestones')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              <span>Proceed to Milestones</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
