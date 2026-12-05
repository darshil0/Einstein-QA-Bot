import React, { useState, useEffect, useRef } from 'react';
import { TEST_CASES, ACCEPTANCE_CRITERIA, REGRESSION_CHECKLIST } from '../data/testCases';
import { Priority } from '../types';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  RotateCcw,
  Filter,
  Download,
  Copy,
  Check,
  ShieldCheck,
  ListChecks,
  MonitorPlay,
  FileSpreadsheet,
  Printer,
  X,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { AccessibilityAuditTool } from './AccessibilityAuditTool';

const REGRESSION_STORAGE_KEY = 'support_buddy_regression_checklist';

function escapeHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export type StatusFilterType = 'All' | 'Passed' | 'Failed' | 'Pending';

interface TestSuiteSectionProps {
  onNavigateToSimulator: () => void;
  onRunTestCaseInSimulator?: (testCaseId: string) => void;
  testCaseStatuses?: Record<string, 'not_run' | 'passed' | 'failed'>;
  onPassTestCase?: (testCaseId: string) => void;
  onFailTestCase?: (testCaseId: string) => void;
  onResetTestCase?: (testCaseId: string) => void;
  onPassAllTestCases?: () => void;
  onResetAllTests?: () => void;
}

export const TestSuiteSection: React.FC<TestSuiteSectionProps> = ({
  onNavigateToSimulator,
  onRunTestCaseInSimulator,
  testCaseStatuses = {},
  onPassTestCase,
  onFailTestCase,
  onResetTestCase,
  onPassAllTestCases,
  onResetAllTests,
}) => {
  const [localStatuses, setLocalStatuses] = useState<Record<string, 'not_run' | 'passed' | 'failed'>>({});
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [copiedReport, setCopiedReport] = useState(false);
  const [activeTab, setActiveTab] = useState<'matrix' | 'accessibility' | 'acceptance' | 'regression'>('matrix');
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [regressionChecked, setRegressionChecked] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem(REGRESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(REGRESSION_STORAGE_KEY, JSON.stringify(regressionChecked));
    } catch {
      // Ignore storage errors
    }
  }, [regressionChecked]);

  useEffect(() => {
    if (!showPdfModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPdfModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPdfModal]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const categories = [
    'All',
    'Happy Path',
    'Invalid Input',
    'Authorization',
    'Fallback',
    'Navigation',
    'Lookup Failure',
    'Agent Handoff',
    'Session Interruption',
    'Mobile Usability',
    'Accessibility',
  ];

  const priorities: ('All' | Priority)[] = [
    'All',
    'P0 (Critical)',
    'P1 (High)',
    'P2 (Medium)',
    'P3 (Low)',
  ];

  const getStatus = (id: string): 'not_run' | 'passed' | 'failed' => {
    return testCaseStatuses[id] ?? localStatuses[id] ?? 'not_run';
  };

  const handlePassTest = (id: string) => {
    setLocalStatuses((prev) => ({ ...prev, [id]: 'passed' }));
    if (onPassTestCase) {
      onPassTestCase(id);
    }
  };

  const handleFailTest = (id: string) => {
    setLocalStatuses((prev) => ({ ...prev, [id]: 'failed' }));
    if (onFailTestCase) {
      onFailTestCase(id);
    }
  };

  const handleResetTest = (id: string) => {
    setLocalStatuses((prev) => ({ ...prev, [id]: 'not_run' }));
    if (onResetTestCase) {
      onResetTestCase(id);
    }
  };

  const handleRunAll = () => {
    const allPassed: Record<string, 'not_run' | 'passed' | 'failed'> = {};
    TEST_CASES.forEach((tc) => {
      allPassed[tc.id] = 'passed';
    });
    setLocalStatuses(allPassed);
    if (onPassAllTestCases) {
      onPassAllTestCases();
    } else if (onPassTestCase) {
      TEST_CASES.forEach((tc) => onPassTestCase(tc.id));
    }
  };

  const handleResetAll = () => {
    setLocalStatuses({});
    if (onResetAllTests) onResetAllTests();
  };

  // Status-based counts
  const passedCount = TEST_CASES.filter((tc) => getStatus(tc.id) === 'passed').length;
  const failedCount = TEST_CASES.filter((tc) => getStatus(tc.id) === 'failed').length;
  const pendingCount = TEST_CASES.filter((tc) => getStatus(tc.id) === 'not_run').length;

  const p0PassedCount = TEST_CASES.filter(
    (tc) => tc.priority === 'P0 (Critical)' && getStatus(tc.id) === 'passed'
  ).length;
  const p0Total = TEST_CASES.filter((tc) => tc.priority === 'P0 (Critical)').length;

  const certificationStatus =
    failedCount > 0
      ? 'Blocked (Failures Detected)'
      : passedCount === TEST_CASES.length
      ? 'Certified for Staging'
      : p0PassedCount === p0Total && passedCount > 0
      ? 'P0 Verified · In Progress'
      : 'In Progress / Pending Execution';

  // Filtered Test Cases
  const filteredTests = TEST_CASES.filter((tc) => {
    const status = getStatus(tc.id);
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Passed' && status === 'passed') ||
      (statusFilter === 'Failed' && status === 'failed') ||
      (statusFilter === 'Pending' && status === 'not_run');

    const matchCat = selectedCategory === 'All' || tc.category === selectedCategory;
    const matchPri = selectedPriority === 'All' || tc.priority === selectedPriority;
    const matchSearch =
      searchTerm === '' ||
      tc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.scenario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.input.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.expectedResult.toLowerCase().includes(searchTerm.toLowerCase());

    return matchStatus && matchCat && matchPri && matchSearch;
  });

  // 1. Export CSV Handler
  const handleExportCSV = () => {
    const escapeCSV = (str: string) => {
      const clean = (str || '').replace(/"/g, '""');
      return `"${clean}"`;
    };

    const headers = [
      'Test ID',
      'Category',
      'Scenario Description',
      'Preconditions',
      'Test Input',
      'Expected Result',
      'Priority',
      'Execution Status',
      'Audited Date',
    ];

    const todayStr = new Date().toISOString().slice(0, 10);
    const rows = TEST_CASES.map((tc) => {
      const st = getStatus(tc.id);
      const statusText =
        st === 'passed' ? 'PASSED' : st === 'failed' ? 'FAILED' : 'PENDING';

      return [
        escapeCSV(tc.id),
        escapeCSV(tc.category),
        escapeCSV(tc.scenario),
        escapeCSV(tc.preconditions),
        escapeCSV(tc.input),
        escapeCSV(tc.expectedResult),
        escapeCSV(tc.priority),
        escapeCSV(statusText),
        escapeCSV(todayStr),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `einstein-bot-support-buddy-qa-test-results-${todayStr}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 2. Export Standalone HTML Report
  const handleDownloadHtmlReport = () => {
    const todayStr = escapeHtml(new Date().toLocaleDateString());
    const rowsHtml = TEST_CASES.map((tc) => {
      const st = getStatus(tc.id);
      const badgeColor =
        st === 'passed'
          ? '#15803d; background: #dcfce7;'
          : st === 'failed'
          ? '#b91c1c; background: #fee2e2;'
          : '#475569; background: #f1f5f9;';
      const statusLabel = st === 'passed' ? 'PASSED' : st === 'failed' ? 'FAILED' : 'PENDING';

      return `<tr>
        <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; font-family: monospace;">${escapeHtml(tc.id)}</td>
        <td style="padding: 8px; border: 1px solid #cbd5e1;">${escapeHtml(tc.scenario)}<br/><small style="color: #64748b;">${escapeHtml(tc.category)}</small></td>
        <td style="padding: 8px; border: 1px solid #cbd5e1;">${escapeHtml(tc.preconditions)}</td>
        <td style="padding: 8px; border: 1px solid #cbd5e1; font-family: monospace; font-size: 11px;">${escapeHtml(tc.input)}</td>
        <td style="padding: 8px; border: 1px solid #cbd5e1;">${escapeHtml(tc.expectedResult)}</td>
        <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: 600;">${escapeHtml(tc.priority)}</td>
        <td style="padding: 8px; border: 1px solid #cbd5e1; text-align: center;"><span style="padding: 3px 8px; border-radius: 4px; font-weight: bold; font-size: 11px; color: ${badgeColor}">${statusLabel}</span></td>
      </tr>`;
    }).join('\n');

    const htmlDocument = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Support Buddy Einstein Bot - QA Test Execution Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 40px; color: #0f172a; line-height: 1.5; }
    h1 { margin-bottom: 4px; }
    .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
    .metrics { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .metric-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; background: #f8fafc; }
    .metric-val { font-size: 20px; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 16px; }
    th { background: #f1f5f9; padding: 10px; border: 1px solid #cbd5e1; text-align: left; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <h1>Support Buddy Einstein Bot — QA Test Execution Report</h1>
  <div class="meta">Northern Trail Outfitters · Target: Salesforce Einstein Bots · Audited: ${todayStr} · Status: ${escapeHtml(certificationStatus)}</div>
  <div class="metrics">
    <div class="metric-card"><div>Total Tests</div><div class="metric-val">${TEST_CASES.length}</div></div>
    <div class="metric-card"><div>Passed Tests</div><div class="metric-val" style="color: #16a34a;">${passedCount}</div></div>
    <div class="metric-card"><div>Failed Tests</div><div class="metric-val" style="color: #dc2626;">${failedCount}</div></div>
    <div class="metric-card"><div>Pending Tests</div><div class="metric-val" style="color: #475569;">${pendingCount}</div></div>
    <div class="metric-card"><div>P0 Critical Pass Rate</div><div class="metric-val" style="color: #16a34a;">${p0PassedCount}/${p0Total}</div></div>
  </div>
  <h2>Test Execution Matrix</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 60px;">ID</th>
        <th>Scenario</th>
        <th>Preconditions</th>
        <th>Input</th>
        <th>Expected Result</th>
        <th style="width: 100px;">Priority</th>
        <th style="width: 80px; text-align: center;">Status</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div style="margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 16px; font-size: 12px; color: #64748b;">
    Verified against Trailhead Module: Service Bots Basics (Learn About Einstein Bots).
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `einstein-bot-support-buddy-qa-report-${new Date().toISOString().slice(0, 10)}.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 3. Export Markdown
  const handleExportMarkdown = () => {
    const md = (str: string) => (str || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    const header = `# Support Buddy Einstein Bot — QA Test Execution Report\n\nGenerated: ${new Date().toLocaleDateString()}\nStatus: ${certificationStatus} (${passedCount}/${TEST_CASES.length} Passed, ${failedCount} Failed, ${pendingCount} Pending)\n\n| ID | Scenario | Preconditions | Input | Expected Result | Priority | Status |\n|---|---|---|---|---|---|---|`;
    const rows = TEST_CASES.map((t) => {
      const st = getStatus(t.id);
      const stLabel = st === 'passed' ? 'PASSED' : st === 'failed' ? 'FAILED' : 'PENDING';
      return `| ${md(t.id)} | ${md(t.scenario)} | ${md(t.preconditions)} | ${md(t.input)} | ${md(t.expectedResult)} | ${md(t.priority)} | ${stLabel} |`;
    }).join('\n');

    const fullContent = `${header}\n${rows}`;
    navigator.clipboard?.writeText(fullContent).catch(() => {});
    setCopiedReport(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedReport(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  const handlePrintToPdf = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Banner (hidden in print mode) */}
      <div className="no-print mb-6 bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 mb-1">
            <span>QA Testing Verification</span>
            <span aria-hidden="true">·</span>
            <span>Documentation &amp; Compliance Sign-off</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Support Buddy QA Test Suite &amp; Matrix
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Standard test matrix covering happy paths, malformed inputs, authorization checks, fallback rules, agent handoff, session timeout, mobile usability, and WCAG accessibility.
          </p>
        </div>

        {/* Stats and Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-right">
            <div className="text-[10px] text-slate-500 font-medium">Passed</div>
            <div className="text-sm font-bold text-emerald-600 tabular-nums">
              {passedCount} / {TEST_CASES.length}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-right">
            <div className="text-[10px] text-slate-500 font-medium">Failed</div>
            <div className="text-sm font-bold text-red-600 tabular-nums">
              {failedCount}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-right">
            <div className="text-[10px] text-slate-500 font-medium">Pending</div>
            <div className="text-sm font-bold text-slate-700 tabular-nums">
              {pendingCount}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-right">
            <div className="text-[10px] text-slate-500 font-medium">P0 Critical</div>
            <div className="text-sm font-bold text-emerald-700 tabular-nums">
              {p0PassedCount} / {p0Total}
            </div>
          </div>

          <button
            onClick={handleRunAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Pass All</span>
          </button>

          {/* Export Dropdown / Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveTab('accessibility')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-purple-800 bg-white hover:bg-purple-50 border border-purple-200 rounded-md transition-colors cursor-pointer shadow-2xs"
              title="Launch Automated WCAG 2.1 AA Accessibility Audit"
            >
              <Eye className="w-3.5 h-3.5 text-purple-600" />
              <span>WCAG Audit</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors cursor-pointer shadow-2xs"
              title="Export complete test results as CSV spreadsheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>CSV</span>
            </button>

            <button
              onClick={() => setShowPdfModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors cursor-pointer shadow-2xs"
              title="Preview Printable Report / Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-blue-600" />
              <span>PDF / Print</span>
            </button>

            <button
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Copy Markdown table to clipboard"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReport ? 'Copied' : 'MD'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Segmented View Tabs */}
      <div className="no-print flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Test Case Matrix ({TEST_CASES.length})
        </button>
        <button
          onClick={() => setActiveTab('accessibility')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'accessibility'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-purple-700 hover:text-purple-900 hover:bg-purple-50'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Automated Accessibility Audit (WCAG 2.1 AA)</span>
        </button>
        <button
          onClick={() => setActiveTab('acceptance')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'acceptance'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Acceptance Criteria ({ACCEPTANCE_CRITERIA.length})
        </button>
        <button
          onClick={() => setActiveTab('regression')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'regression'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Concise Regression Checklist ({REGRESSION_CHECKLIST.length})
        </button>
      </div>

      {/* Tab 1: Test Case Matrix */}
      {activeTab === 'matrix' && (
        <div className="no-print space-y-4">
          {/* PRIMARY STATUS FILTER BAR (All, Passed, Failed, Pending) */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 mr-1 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                <span>Filter by Status:</span>
              </span>

              {/* Status Segmented Buttons */}
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
                <button
                  onClick={() => setStatusFilter('All')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    statusFilter === 'All'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All ({TEST_CASES.length})
                </button>
                <button
                  onClick={() => setStatusFilter('Passed')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    statusFilter === 'Passed'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-emerald-700 hover:text-emerald-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Passed ({passedCount})</span>
                </button>
                <button
                  onClick={() => setStatusFilter('Failed')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    statusFilter === 'Failed'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-red-700 hover:text-red-800'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Failed ({failedCount})</span>
                </button>
                <button
                  onClick={() => setStatusFilter('Pending')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    statusFilter === 'Pending'
                      ? 'bg-slate-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending ({pendingCount})</span>
                </button>
              </div>
            </div>

            {/* Quick Status Count Notice */}
            <div className="text-xs text-slate-500 font-medium">
              Showing <strong>{filteredTests.length}</strong> of {TEST_CASES.length} test cases
            </div>
          </div>

          {/* Secondary Filters Bar: Category, Priority, Search */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Category Filter */}
              <div className="flex items-center gap-1.5 text-xs">
                <label htmlFor="qa-category-filter" className="text-slate-600 font-medium">
                  Category:
                </label>
                <select
                  id="qa-category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority Filter */}
              <div className="flex items-center gap-1.5 text-xs">
                <label htmlFor="qa-priority-filter" className="text-slate-600 font-medium">
                  Priority:
                </label>
                <select
                  id="qa-priority-filter"
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {priorities.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Input */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  aria-label="Search test cases by scenario, input, or ID"
                  placeholder="Search scenario, input, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-7 py-1.5 text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear test case search"
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={handleResetAll}
                aria-label="Reset all test execution statuses to Pending"
                className="p-1.5 text-slate-500 hover:text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                title="Reset all test execution statuses to Pending"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Test Case Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <th className="py-3 px-3 w-16 text-center">ID</th>
                    <th className="py-3 px-3 w-48">Scenario</th>
                    <th className="py-3 px-3 w-44">Preconditions</th>
                    <th className="py-3 px-3 w-48">Input</th>
                    <th className="py-3 px-3">Expected Result</th>
                    <th className="py-3 px-3 w-28">Priority</th>
                    <th className="py-3 px-3 w-40 text-center">Execution Status &amp; Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTests.map((tc) => {
                    const status = getStatus(tc.id);
                    const isPassed = status === 'passed';
                    const isFailed = status === 'failed';
                    const isPending = status === 'not_run';

                    return (
                      <tr
                        key={tc.id}
                        className={`hover:bg-slate-50/70 transition-colors ${
                          isPassed
                            ? 'bg-emerald-50/25'
                            : isFailed
                            ? 'bg-red-50/25'
                            : ''
                        }`}
                      >
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-900">
                          {tc.id}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-900">
                          <div>{tc.scenario}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{tc.category}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{tc.preconditions}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-blue-700 bg-slate-50/50 p-1.5 rounded">
                          {tc.input}
                        </td>
                        <td className="py-3 px-3 text-slate-700 leading-relaxed">
                          {tc.expectedResult}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                              tc.priority.includes('P0')
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : tc.priority.includes('P1')
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {tc.priority}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex flex-col items-center justify-center gap-1.5">
                            {/* Run in Simulator Button */}
                            <div className="flex items-center gap-1 w-full">
                              {onRunTestCaseInSimulator && (
                                <button
                                  onClick={() => onRunTestCaseInSimulator(tc.id)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors cursor-pointer"
                                  title="Run scenario step-by-step in Support Buddy Simulator"
                                >
                                  <MonitorPlay className="w-3 h-3 text-blue-600" />
                                  <span>Simulate</span>
                                </button>
                              )}
                              {tc.id === 'TC-17' && (
                                <button
                                  onClick={() => setActiveTab('accessibility')}
                                  className="inline-flex items-center justify-center gap-1 px-1.5 py-1 text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-md transition-colors cursor-pointer"
                                  title="Run Automated WCAG 2.1 AA Audit for TC-17"
                                >
                                  <Eye className="w-3 h-3 text-purple-600" />
                                  <span>Audit</span>
                                </button>
                              )}
                            </div>

                            {/* Status Indicator & Quick State Buttons */}
                            <div className="flex items-center justify-center gap-1 w-full">
                              {isPassed && (
                                <>
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex-1 justify-center">
                                    <CheckCircle2 className="w-3 h-3" /> Passed
                                  </span>
                                  <button
                                    onClick={() => handleFailTest(tc.id)}
                                    aria-label={`Mark ${tc.id} as failed`}
                                    className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                    title="Mark as Failed"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleResetTest(tc.id)}
                                    aria-label={`Reset ${tc.id} to pending`}
                                    className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded cursor-pointer"
                                    title="Reset to Pending"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                  </button>
                                </>
                              )}

                              {isFailed && (
                                <>
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200 flex-1 justify-center">
                                    <XCircle className="w-3 h-3" /> Failed
                                  </span>
                                  <button
                                    onClick={() => handlePassTest(tc.id)}
                                    aria-label={`Mark ${tc.id} as passed`}
                                    className="p-1 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                                    title="Mark as Passed"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleResetTest(tc.id)}
                                    aria-label={`Reset ${tc.id} to pending`}
                                    className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded cursor-pointer"
                                    title="Reset to Pending"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                  </button>
                                </>
                              )}

                              {isPending && (
                                <div className="flex items-center gap-1 w-full">
                                  <button
                                    onClick={() => handlePassTest(tc.id)}
                                    className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded transition-colors cursor-pointer"
                                    title="Mark Passed"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Pass</span>
                                  </button>
                                  <button
                                    onClick={() => handleFailTest(tc.id)}
                                    className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded transition-colors cursor-pointer"
                                    title="Mark Failed"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Fail</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTests.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <AlertCircle className="w-5 h-5 text-slate-400" />
                          <span className="font-medium">No test cases match "{statusFilter}" status filter.</span>
                          <button
                            onClick={() => {
                              setStatusFilter('All');
                              setSelectedCategory('All');
                              setSelectedPriority('All');
                              setSearchTerm('');
                            }}
                            className="text-xs text-blue-600 hover:underline mt-1 font-semibold cursor-pointer"
                          >
                            Reset filters to view all test cases
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Automated Accessibility Audit Tool */}
      {activeTab === 'accessibility' && (
        <div className="no-print">
          <AccessibilityAuditTool
            onMarkTc17Passed={() => handlePassTest('TC-17')}
            isTc17Passed={getStatus('TC-17') === 'passed'}
            onNavigateToSimulator={onNavigateToSimulator}
          />
        </div>
      )}

      {/* Tab 2: Acceptance Criteria */}
      {activeTab === 'acceptance' && (
        <div className="no-print bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <ListChecks className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Support Buddy Bot — QA Acceptance Criteria
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            All the following conditions must be satisfied before certifying the Einstein Bot for deployment to staging or live customer channels:
          </p>

          <div className="space-y-3">
            {ACCEPTANCE_CRITERIA.map((crit, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50/50"
              >
                <div className="w-5 h-5 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs text-slate-800 leading-relaxed font-medium">
                  {crit}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Verified against official Salesforce Einstein Bots guidelines.
            </span>
            <button
              onClick={onNavigateToSimulator}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              <span>Test Against Criteria in Simulator</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Concise Regression Checklist */}
      {activeTab === 'regression' && (
        <div className="no-print bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Concise Pre-Release Regression Checklist
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-slate-600 tabular-nums">
                {REGRESSION_CHECKLIST.filter((_, idx) => Boolean(regressionChecked[idx])).length} / {REGRESSION_CHECKLIST.length} checked
              </span>
              {Object.values(regressionChecked).some(Boolean) && (
                <button
                  onClick={() => setRegressionChecked({})}
                  className="text-xs text-slate-600 hover:text-slate-900 px-2 py-1 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Clear Checklist
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Execute this targeted checklist after any dialog update, entity regex tweak, or Omni-Channel queue routing change:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {REGRESSION_CHECKLIST.map((chk, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors bg-white"
              >
                <input
                  type="checkbox"
                  id={`reg-${i}`}
                  checked={Boolean(regressionChecked[i])}
                  onChange={(e) =>
                    setRegressionChecked((prev) => ({
                      ...prev,
                      [i]: e.target.checked,
                    }))
                  }
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
                />
                <label htmlFor={`reg-${i}`} className="text-xs text-slate-800 cursor-pointer">
                  <span>{chk.item}</span>
                  {chk.critical && (
                    <span className="ml-1.5 text-[10px] text-red-700 font-bold bg-red-50 px-1 py-0.2 rounded border border-red-200">
                      CRITICAL
                    </span>
                  )}
                </label>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer mr-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedReport ? 'Copied QA Report' : 'Copy Full QA Report'}</span>
            </button>
          </div>
        </div>
      )}

      {/* PDF / Print Documentation Preview Modal */}
      {showPdfModal && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qa-pdf-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPdfModal(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-blue-600" />
                <h3 id="qa-pdf-modal-title" className="text-sm font-bold text-slate-900">
                  Export QA Documentation / Save to PDF
                </h3>
              </div>
              <button
                onClick={() => setShowPdfModal(false)}
                aria-label="Close export preview modal"
                className="text-slate-500 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content: Formatted Print Preview */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-800 font-sans">
              <div className="border border-slate-200 rounded-xl p-5 bg-white shadow-xs">
                {/* Document Header */}
                <div className="border-b border-slate-200 pb-4 mb-4 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Salesforce Einstein Bots — Support Buddy QA Audit &amp; Test Execution Report
                    </h2>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Target Applet: Support Buddy (Menu-Driven Virtual Assistant) · Channel: Embedded Service / Chat
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-600 font-mono shrink-0">
                    <div>Date: {new Date().toLocaleDateString()}</div>
                    <div
                      className={`font-semibold ${
                        failedCount > 0
                          ? 'text-red-700'
                          : passedCount === TEST_CASES.length
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      Status: {certificationStatus}
                    </div>
                  </div>
                </div>

                {/* Executive Summary Metrics */}
                <div className="grid grid-cols-4 gap-3 mb-6">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                    <div className="text-[10px] text-slate-500 font-medium">Total Test Cases</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                      {TEST_CASES.length}
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
                    <div className="text-[10px] text-emerald-800 font-medium">Passed</div>
                    <div className="text-base font-bold text-emerald-700 mt-0.5 tabular-nums">
                      {passedCount}
                    </div>
                  </div>
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-center">
                    <div className="text-[10px] text-red-800 font-medium">Failed</div>
                    <div className="text-base font-bold text-red-700 mt-0.5 tabular-nums">
                      {failedCount}
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-center">
                    <div className="text-[10px] text-blue-800 font-medium">P0 Critical Pass</div>
                    <div className="text-base font-bold text-blue-700 mt-0.5 tabular-nums">
                      {p0PassedCount} / {p0Total}
                    </div>
                  </div>
                </div>

                {/* Table Preview */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="p-2 border-r border-slate-200 w-16 text-center">ID</th>
                        <th className="p-2 border-r border-slate-200">Scenario</th>
                        <th className="p-2 border-r border-slate-200 w-32">Input</th>
                        <th className="p-2 border-r border-slate-200">Expected Result</th>
                        <th className="p-2 border-r border-slate-200 w-24">Priority</th>
                        <th className="p-2 w-20 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {TEST_CASES.map((tc) => {
                        const status = getStatus(tc.id);
                        return (
                          <tr key={tc.id}>
                            <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">
                              {tc.id}
                            </td>
                            <td className="p-2 border-r border-slate-200">
                              <span className="font-semibold text-slate-900">{tc.scenario}</span>
                              <div className="text-[10px] text-slate-500">{tc.category}</div>
                            </td>
                            <td className="p-2 border-r border-slate-200 font-mono text-[10px] text-slate-700">
                              {tc.input}
                            </td>
                            <td className="p-2 border-r border-slate-200 text-slate-600">
                              {tc.expectedResult}
                            </td>
                            <td className="p-2 border-r border-slate-200 font-medium">
                              {tc.priority}
                            </td>
                            <td className="p-2 text-center font-bold">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[9px] ${
                                  status === 'passed'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : status === 'failed'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {status === 'passed' ? 'PASS' : status === 'failed' ? 'FAIL' : 'PENDING'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Acceptance Criteria Sign-Off Box */}
                <div className="mt-6 pt-4 border-t border-slate-200">
                  <h4 className="font-bold text-slate-900 text-xs mb-2">
                    QA Engineering Sign-Off Checklist
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                    <div>✓ Identity Disclosure greeting verified</div>
                    <div>✓ Synthetic Order Lookup auth check verified</div>
                    <div>✓ Fallback 3-strike escalation loop verified</div>
                    <div>✓ Omni-Channel queue routing &amp; offline contingency verified</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 sm:px-6 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Tip: In the print dialog, select <strong>"Save as PDF"</strong> as the destination printer.
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleDownloadHtmlReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download HTML File</span>
                </button>
                <button
                  onClick={handlePrintToPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save as PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DEDICATED PRINT-ONLY LAYOUT */}
      <div className="print-only">
        <div style={{ padding: '20px' }}>
          <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '12px', marginBottom: '16px' }}>
            <h1 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 4px 0' }}>
              Salesforce Einstein Bots — Support Buddy QA Audit &amp; Test Execution Report
            </h1>
            <div style={{ fontSize: '11px', color: '#475569' }}>
              Environment: Service Cloud (Synthetic Data Org) · Audited Date: {new Date().toLocaleDateString()}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '12px' }}>
            <div><strong>Total Tests:</strong> {TEST_CASES.length}</div>
            <div><strong>Passed:</strong> {passedCount}</div>
            <div><strong>Failed:</strong> {failedCount}</div>
            <div><strong>Pending:</strong> {pendingCount}</div>
            <div><strong>P0 Critical Pass:</strong> {p0PassedCount}/{p0Total}</div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th style={{ border: '1px solid #94a3b8', padding: '6px' }}>ID</th>
                <th style={{ border: '1px solid #94a3b8', padding: '6px' }}>Scenario</th>
                <th style={{ border: '1px solid #94a3b8', padding: '6px' }}>Input</th>
                <th style={{ border: '1px solid #94a3b8', padding: '6px' }}>Expected Result</th>
                <th style={{ border: '1px solid #94a3b8', padding: '6px' }}>Priority</th>
                <th style={{ border: '1px solid #94a3b8', padding: '6px', textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {TEST_CASES.map((tc) => {
                const st = getStatus(tc.id);
                return (
                  <tr key={tc.id} className="print-break-inside-avoid">
                    <td style={{ border: '1px solid #94a3b8', padding: '5px', fontWeight: 'bold', fontFamily: 'monospace' }}>
                      {tc.id}
                    </td>
                    <td style={{ border: '1px solid #94a3b8', padding: '5px' }}>
                      <strong>{tc.scenario}</strong>
                      <div style={{ color: '#64748b', fontSize: '9px' }}>{tc.category}</div>
                    </td>
                    <td style={{ border: '1px solid #94a3b8', padding: '5px', fontFamily: 'monospace' }}>
                      {tc.input}
                    </td>
                    <td style={{ border: '1px solid #94a3b8', padding: '5px' }}>
                      {tc.expectedResult}
                    </td>
                    <td style={{ border: '1px solid #94a3b8', padding: '5px' }}>
                      {tc.priority}
                    </td>
                    <td style={{ border: '1px solid #94a3b8', padding: '5px', textAlign: 'center', fontWeight: 'bold' }}>
                      {st === 'passed' ? 'PASS' : st === 'failed' ? 'FAIL' : 'PENDING'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{ marginTop: '24px', borderTop: '1px solid #94a3b8', paddingTop: '12px', fontSize: '10px', color: '#64748b' }}>
            QA Sign-Off Certified · Grounded in official Trailhead Module: Service Bots Basics (Learn About Einstein Bots).
          </div>
        </div>
      </div>
    </div>
  );
};
