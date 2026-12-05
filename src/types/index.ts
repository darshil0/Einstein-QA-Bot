export type TabType = 'discovery' | 'milestones' | 'simulator' | 'qa-suite' | 'knowledge' | 'references';

export interface KnowledgeArticle {
  id: string; // e.g. 'KA-00101'
  title: string;
  category: 'Returns & Refunds' | 'Shipping & Delivery' | 'Product & Warranty' | 'Billing & Accounts' | 'General Store Policy';
  summary: string;
  body: string;
  keywords: string[];
  isPublished: boolean;
  viewCount?: number;
  lastUpdated: string;
}

export interface DiscoveryQuestion {
  id: string;
  category: string;
  question: string;
  whyItMatters: string;
  options: {
    label: string;
    value: string;
    isReady: boolean;
    blockerNotes?: string;
  }[];
  officialCitation: string;
}

export interface EnvironmentState {
  edition: string;
  permissions: string;
  omniChannel: string;
  deploymentChannel: string;
  agentPresence: string;
}

export interface SetupStep {
  stepNumber: number;
  title: string;
  instructions: string[];
  salesforcePath: string;
  configDetails?: Record<string, string>;
}

export interface Milestone {
  id: number;
  title: string;
  badge: string;
  objective: string;
  dialogsInvolved: string[];
  variablesUsed: string[];
  entitiesUsed?: string[];
  steps: SetupStep[];
  expectedResult: string;
  verificationAndTroubleshooting: {
    howToVerify: string[];
    commonErrors: { error: string; solution: string }[];
  };
  checkpointQuestion: string;
}

export interface SyntheticOrder {
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  item: string;
  carrier?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  deliveredDate?: string;
}

export type Priority = 'P0 (Critical)' | 'P1 (High)' | 'P2 (Medium)' | 'P3 (Low)';

export interface TestCase {
  id: string;
  category: 'Happy Path' | 'Invalid Input' | 'Authorization' | 'Fallback' | 'Navigation' | 'Lookup Failure' | 'Agent Handoff' | 'Session Interruption' | 'Mobile Usability' | 'Accessibility';
  scenario: string;
  preconditions: string;
  input: string;
  expectedResult: string;
  priority: Priority;
  stepsToRun?: string[];
  status?: 'not_run' | 'passed' | 'failed';
}

export interface BotMessage {
  id: string;
  sender: 'bot' | 'user' | 'system' | 'agent';
  text: string;
  timestamp: string;
  options?: { label: string; value: string }[];
  isError?: boolean;
  metadata?: {
    dialogName?: string;
    ruleAction?: string;
  };
}

export interface BotState {
  activeDialog: string;
  previousDialog?: string;
  variables: {
    vOrderNumber: string;
    vCustomerEmail: string;
    vCustomerName: string;
    vIsAuthenticated: boolean;
    vLookupAttempts: number;
    vFallbackAttempts: number;
    vAgentAvailability: 'Available' | 'Offline';
    vCaseCreatedNumber?: string;
  };
  stepTrace: string[];
}
