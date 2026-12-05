import { useState, useEffect } from 'react';
import { TabType, KnowledgeArticle } from './types';
import { Header } from './components/Header';
import { DiscoverySection } from './components/DiscoverySection';
import { MilestonesSection } from './components/MilestonesSection';
import { BotSimulator } from './components/BotSimulator';
import { TestSuiteSection } from './components/TestSuiteSection';
import { KnowledgeBaseSection } from './components/KnowledgeBaseSection';
import { ReferencesSection } from './components/ReferencesSection';
import { INITIAL_KNOWLEDGE_ARTICLES } from './data/knowledgeArticles';
import { TEST_CASES } from './data/testCases';

const STORAGE_KEY_ACTIVE_TAB = 'support_buddy_active_tab';
const STORAGE_KEY_TEST_STATUSES = 'support_buddy_test_case_statuses';
const STORAGE_KEY_KNOWLEDGE_ARTICLES = 'support_buddy_knowledge_articles';
const VALID_TABS: TabType[] = ['discovery', 'milestones', 'simulator', 'qa-suite', 'knowledge', 'references'];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_TAB);
      if (saved && VALID_TABS.includes(saved as TabType)) {
        return saved as TabType;
      }
    } catch (e) {
      console.warn('Unable to read activeTab from localStorage', e);
    }
    return 'discovery';
  });

  const [activeTestCaseId, setActiveTestCaseId] = useState<string | null>(null);

  const [testCaseStatuses, setTestCaseStatuses] = useState<Record<string, 'not_run' | 'passed' | 'failed'>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TEST_STATUSES);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Unable to read testCaseStatuses from localStorage', e);
    }
    return {};
  });

  const [knowledgeArticles, setKnowledgeArticles] = useState<KnowledgeArticle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_KNOWLEDGE_ARTICLES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Unable to read knowledgeArticles from localStorage', e);
    }
    return INITIAL_KNOWLEDGE_ARTICLES;
  });

  const [simulatorInitialQuery, setSimulatorInitialQuery] = useState<string | null>(null);

  // Sync activeTab to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_TAB, activeTab);
    } catch (e) {
      console.warn('Unable to save activeTab to localStorage', e);
    }
  }, [activeTab]);

  // Sync testCaseStatuses to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TEST_STATUSES, JSON.stringify(testCaseStatuses));
    } catch (e) {
      console.warn('Unable to save testCaseStatuses to localStorage', e);
    }
  }, [testCaseStatuses]);

  // Sync knowledgeArticles to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_KNOWLEDGE_ARTICLES, JSON.stringify(knowledgeArticles));
    } catch (e) {
      console.warn('Unable to save knowledgeArticles to localStorage', e);
    }
  }, [knowledgeArticles]);

  const handleRunTestCaseInSimulator = (testCaseId: string) => {
    setActiveTestCaseId(testCaseId);
    setActiveTab('simulator');
  };

  const handlePassTestCase = (testCaseId: string) => {
    setTestCaseStatuses((prev) => ({
      ...prev,
      [testCaseId]: 'passed',
    }));
  };

  const handleFailTestCase = (testCaseId: string) => {
    setTestCaseStatuses((prev) => ({
      ...prev,
      [testCaseId]: 'failed',
    }));
  };

  const handleResetTestCase = (testCaseId: string) => {
    setTestCaseStatuses((prev) => {
      const next = { ...prev };
      delete next[testCaseId];
      return next;
    });
  };

  const handlePassAllTests = () => {
    const allPassed: Record<string, 'not_run' | 'passed' | 'failed'> = {};
    TEST_CASES.forEach((tc) => {
      allPassed[tc.id] = 'passed';
    });
    setTestCaseStatuses(allPassed);
  };

  const handleResetAllTests = () => {
    setTestCaseStatuses({});
  };

  const handleAddArticle = (newArt: Omit<KnowledgeArticle, 'id' | 'viewCount' | 'lastUpdated'>) => {
    setKnowledgeArticles((prev) => {
      const maxNum = prev.reduce((max, art) => {
        const match = art.id.match(/KA-(\d+)/);
        return match ? Math.max(max, parseInt(match[1], 10)) : max;
      }, 100);
      const newId = `KA-${String(maxNum + 1).padStart(5, '0')}`;
      const created: KnowledgeArticle = {
        ...newArt,
        id: newId,
        viewCount: 0,
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      return [created, ...prev];
    });
  };

  const handleUpdateArticle = (updated: KnowledgeArticle) => {
    setKnowledgeArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleDeleteArticle = (id: string) => {
    setKnowledgeArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const handleResetArticles = () => {
    setKnowledgeArticles(INITIAL_KNOWLEDGE_ARTICLES);
  };

  const handleTestArticleInSimulator = (sampleQuery: string) => {
    setActiveTestCaseId(null);
    setSimulatorInitialQuery(sampleQuery);
    setActiveTab('simulator');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* 3-Zone Top Navigation Bar */}
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
        }}
        onLaunchSimulator={() => {
          setActiveTestCaseId(null);
          setActiveTab('simulator');
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'discovery' && (
          <DiscoverySection onNavigate={(tab) => setActiveTab(tab)} />
        )}

        {activeTab === 'milestones' && (
          <MilestonesSection
            onNavigate={(tab) => setActiveTab(tab)}
            onLaunchSimulatorWithScenario={(scenario) => {
              if (TEST_CASES.some((tc) => tc.id === scenario)) {
                setActiveTestCaseId(scenario);
              }
              setActiveTab('simulator');
            }}
          />
        )}

        {activeTab === 'simulator' && (
          <BotSimulator
            activeTestCaseId={activeTestCaseId}
            onPassTestCase={handlePassTestCase}
            onClearActiveTestCase={() => setActiveTestCaseId(null)}
            onNavigateToQaSuite={() => setActiveTab('qa-suite')}
            knowledgeArticles={knowledgeArticles}
            initialSearchQuery={simulatorInitialQuery}
            onClearInitialQuery={() => setSimulatorInitialQuery(null)}
          />
        )}

        {activeTab === 'qa-suite' && (
          <TestSuiteSection
            onNavigateToSimulator={() => {
              setActiveTestCaseId(null);
              setActiveTab('simulator');
            }}
            onRunTestCaseInSimulator={handleRunTestCaseInSimulator}
            testCaseStatuses={testCaseStatuses}
            onPassTestCase={handlePassTestCase}
            onFailTestCase={handleFailTestCase}
            onResetTestCase={handleResetTestCase}
            onPassAllTestCases={handlePassAllTests}
            onResetAllTests={handleResetAllTests}
          />
        )}

        {activeTab === 'knowledge' && (
          <KnowledgeBaseSection
            articles={knowledgeArticles}
            onAddArticle={handleAddArticle}
            onUpdateArticle={handleUpdateArticle}
            onDeleteArticle={handleDeleteArticle}
            onResetArticles={handleResetArticles}
            onTestArticleInSimulator={handleTestArticleInSimulator}
          />
        )}

        {activeTab === 'references' && <ReferencesSection />}
      </main>

      {/* Clean Footer adhering to design constitution */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Support Buddy Einstein Bots Mentor</span>
            <span aria-hidden="true">·</span>
            <span>Menu-Driven Customer Support Chatbot</span>
            <span aria-hidden="true">·</span>
            <span>QA Testing Workbench</span>
          </div>
          <div className="flex items-center gap-4 text-slate-600">
            <button
              onClick={() => setActiveTab('knowledge')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Knowledge Base
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setActiveTab('references')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Trailhead Service Bots Basics
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setActiveTab('qa-suite')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              WCAG 2.1 AA Compliant
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
