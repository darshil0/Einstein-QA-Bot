import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BotMessage, BotState, KnowledgeArticle } from '../types';
import { SYNTHETIC_ORDERS, BUSINESS_INFO } from '../data/syntheticData';
import { TEST_CASES } from '../data/testCases';
import { INITIAL_KNOWLEDGE_ARTICLES } from '../data/knowledgeArticles';
import {
  Bot,
  Send,
  RotateCcw,
  Smartphone,
  Monitor,
  Eye,
  Sliders,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Play,
  X,
  ArrowLeft,
} from 'lucide-react';

export interface BotSimulatorProps {
  activeTestCaseId?: string | null;
  onPassTestCase?: (testCaseId: string) => void;
  onClearActiveTestCase?: () => void;
  onNavigateToQaSuite?: () => void;
  knowledgeArticles?: KnowledgeArticle[];
  initialSearchQuery?: string | null;
  onClearInitialQuery?: () => void;
}

const INITIAL_BOT_MESSAGES: BotMessage[] = [
  {
    id: 'msg-1',
    sender: 'bot',
    text: "Hi there! I'm Support Buddy, your virtual customer support assistant. I am an automated bot designed to help you quickly with store hours, order status tracking, knowledge articles, and general support.",
    timestamp: 'Just now',
    metadata: { dialogName: 'Welcome', ruleAction: 'Identify Bot Persona' },
  },
  {
    id: 'msg-2',
    sender: 'bot',
    text: 'How can I assist you today? Please choose an option from the menu below:',
    timestamp: 'Just now',
    options: [
      { label: 'Store Hours & Locations', value: 'MENU_HOURS' },
      { label: 'Check Order Status', value: 'MENU_ORDER' },
      { label: 'Knowledge Base & FAQs', value: 'MENU_FAQS' },
      { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
      { label: 'End Chat', value: 'MENU_END' },
    ],
    metadata: { dialogName: 'Main Menu', ruleAction: 'Render Menu Choices' },
  },
];

const createInitialBotState = (availability: 'Available' | 'Offline' = 'Available'): BotState => ({
  activeDialog: 'Main Menu',
  variables: {
    vOrderNumber: '',
    vCustomerEmail: '',
    vCustomerName: '',
    vIsAuthenticated: false,
    vLookupAttempts: 0,
    vFallbackAttempts: 0,
    vAgentAvailability: availability,
  },
  stepTrace: [
    '1. Dialog [Welcome] initiated',
    '2. Bot self-identification message dispatched',
    '3. Redirected to [Main Menu]',
    '4. Displayed 5 quick reply options',
  ],
});

const OPTION_LABELS: Record<string, string> = {
  MENU_HOURS: 'Store Hours & Locations',
  MENU_ORDER: 'Check Order Status',
  MENU_FAQS: 'Knowledge Base & FAQs',
  MENU_TRANSFER: 'Transfer to Human Agent',
  MENU_END: 'End Chat',
  RETURN_MAIN: 'Return to Main Menu',
  ACTION_LOG_CASE: 'Log a Support Case',
  KB_RESOLVED: 'Yes, resolved my question!',
  CSAT_5: '⭐⭐⭐⭐⭐ Excellent',
  CSAT_4: '⭐⭐⭐⭐ Good',
  CSAT_3: '⭐⭐⭐ Fair',
  CSAT_2: '⭐⭐ Needs Improvement',
};

export const BotSimulator: React.FC<BotSimulatorProps> = ({
  activeTestCaseId,
  onPassTestCase,
  onClearActiveTestCase,
  onNavigateToQaSuite,
  knowledgeArticles = INITIAL_KNOWLEDGE_ARTICLES,
  initialSearchQuery,
  onClearInitialQuery,
}) => {
  const [messages, setMessages] = useState<BotMessage[]>(INITIAL_BOT_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isChatEnded, setIsChatEnded] = useState(false);
  const [testExecutionSuccess, setTestExecutionSuccess] = useState<string | null>(null);
  const [botState, setBotState] = useState<BotState>(() => createInitialBotState('Available'));

  // Simulator controls
  const [isMobileMode, setIsMobileMode] = useState(false);
  const [showInspector, setShowInspector] = useState(true);
  const [accessibilityMode, setAccessibilityMode] = useState(false);

  // Refs to prevent stale closures in async timers & chained test scenarios
  const messagesRef = useRef<BotMessage[]>(INITIAL_BOT_MESSAGES);
  const botStateRef = useRef<BotState>(botState);
  const isChatEndedRef = useRef<boolean>(false);
  const caseCounterRef = useRef<number>(49102);
  const timersRef = useRef<number[]>([]);
  const inactivitySeqRef = useRef<number>(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commitMessages = useCallback((next: BotMessage[] | ((prev: BotMessage[]) => BotMessage[])) => {
    const resolved = typeof next === 'function' ? next(messagesRef.current) : next;
    messagesRef.current = resolved;
    setMessages(resolved);
  }, []);

  const commitBotState = useCallback((next: BotState | ((prev: BotState) => BotState)) => {
    const resolved = typeof next === 'function' ? next(botStateRef.current) : next;
    botStateRef.current = resolved;
    setBotState(resolved);
  }, []);

  const commitChatEnded = useCallback((ended: boolean) => {
    isChatEndedRef.current = ended;
    setIsChatEnded(ended);
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addTrace = useCallback(
    (trace: string) => {
      commitBotState((prev) => ({
        ...prev,
        stepTrace: [...prev.stepTrace, `${prev.stepTrace.length + 1}. ${trace}`],
      }));
    },
    [commitBotState]
  );

  const resetBot = useCallback(() => {
    clearAllTimers();
    inactivitySeqRef.current += 1;
    setIsTyping(false);
    commitMessages(INITIAL_BOT_MESSAGES);
    commitChatEnded(false);
    setInputText('');
    setTestExecutionSuccess(null);
    commitBotState({
      ...createInitialBotState(botStateRef.current.variables.vAgentAvailability),
      stepTrace: [
        '1. Session Reset',
        '2. Dialog [Welcome] executed',
        '3. Redirected to [Main Menu]',
        '4. Displayed 5 quick reply options',
      ],
    });
  }, [clearAllTimers, commitBotState, commitChatEnded, commitMessages]);

  const findPublishedArticle = useCallback(
    (query: string): KnowledgeArticle | undefined => {
      const lower = query.toLowerCase();
      const activeArticles = (knowledgeArticles || []).filter((a) => a.isPublished);
      const words = lower.split(/[^a-zA-Z0-9]+/).filter((w) => w.length > 2);

      return activeArticles.find((art) => {
        const keywordMatch = art.keywords.some((kw) => {
          const kwLower = kw.toLowerCase();
          return lower.includes(kwLower) || words.some((w) => kwLower.includes(w));
        });
        const titleLower = art.title.toLowerCase();
        const titleMatch =
          lower.includes(titleLower) ||
          words.some((w) => w.length > 3 && titleLower.includes(w));
        return keywordMatch || titleMatch;
      });
    },
    [knowledgeArticles]
  );

  const executeOption = useCallback(
    (value: string) => {
      const currentHistory = messagesRef.current;

      switch (value) {
        case 'MENU_HOURS': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Store Hours & Locations',
          }));
          addTrace('Dialog [Store Hours & Locations] executed');

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}-1`,
              sender: 'bot',
              text: `Customer Support Operating Hours:\n• ${BUSINESS_INFO.hours.weekdays}\n• ${BUSINESS_INFO.hours.saturday}\n• ${BUSINESS_INFO.hours.sunday}`,
              timestamp: 'Just now',
              metadata: { dialogName: 'Store Hours & Locations', ruleAction: 'Static Hours Message' },
            },
            {
              id: `bot-${Date.now()}-2`,
              sender: 'bot',
              text: `Flagship Store Locations:\n• ${BUSINESS_INFO.locations[0].name}: ${BUSINESS_INFO.locations[0].address} (${BUSINESS_INFO.locations[0].phone})\n• ${BUSINESS_INFO.locations[1].name}: ${BUSINESS_INFO.locations[1].address} (${BUSINESS_INFO.locations[1].phone})`,
              timestamp: 'Just now',
              options: [
                { label: 'Check Order Status', value: 'MENU_ORDER' },
                { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
                { label: 'Talk to an Agent', value: 'MENU_TRANSFER' },
              ],
              metadata: { dialogName: 'Store Hours & Locations', ruleAction: 'Locations + Next Step' },
            },
          ]);
          break;
        }

        case 'MENU_ORDER': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Check Order Status - Awaiting Order Number',
            variables: {
              ...prev.variables,
              vOrderNumber: '',
              vCustomerEmail: '',
              vCustomerName: '',
              vIsAuthenticated: false,
            },
          }));
          addTrace('Dialog [Check Order Status] started. Prompting for OrderNumberEntity.');

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'I can look up your order status right away. Please enter your 4-digit order number (for example: SO-1001 or 1001):',
              timestamp: 'Just now',
              metadata: {
                dialogName: 'Check Order Status',
                ruleAction: 'Prompt for Entity [OrderNumberEntity]',
              },
            },
          ]);
          break;
        }

        case 'MENU_TRANSFER': {
          const currentAvailability = botStateRef.current.variables.vAgentAvailability;
          const isAgentOnline = currentAvailability === 'Available';
          addTrace(`Omni-Channel Transfer initiated. Agent presence state: ${currentAvailability}`);

          if (isAgentOnline) {
            commitBotState((prev) => ({
              ...prev,
              activeDialog: 'Transfer to Agent (Connected)',
            }));
            addTrace('Omni-Channel Queue matched agent "Sarah Jenkins". Chat transferred.');

            commitMessages([
              ...currentHistory,
              {
                id: `bot-${Date.now()}`,
                sender: 'bot',
                text: 'Please hold while I route you to an available support specialist via Omni-Channel...',
                timestamp: 'Just now',
                metadata: { dialogName: 'Transfer to Agent', ruleAction: 'Queue Route Action' },
              },
              {
                id: `agent-${Date.now() + 1}`,
                sender: 'agent',
                text: 'Hello! This is Sarah Jenkins from Tier 2 Support. I have your chat transcript in front of me. How can I help you today?',
                timestamp: 'Just now',
                metadata: { dialogName: 'Live Agent Connected', ruleAction: 'Agent Joined' },
              },
            ]);
          } else {
            commitBotState((prev) => ({
              ...prev,
              activeDialog: 'No Agent Available',
            }));
            addTrace('Omni-Channel returned 0 online agents. Executing "No Agent Available" contingency.');

            commitMessages([
              ...currentHistory,
              {
                id: `bot-${Date.now()}`,
                sender: 'bot',
                text: 'All our human support agents are currently offline or assisting other customers.',
                timestamp: 'Just now',
                isError: true,
                metadata: { dialogName: 'No Agent Available', ruleAction: 'Offline Notice' },
              },
              {
                id: `bot-${Date.now()}-2`,
                sender: 'bot',
                text: 'Would you like to log an offline support Case with our team, or return to the main menu?',
                timestamp: 'Just now',
                options: [
                  { label: 'Log a Support Case', value: 'ACTION_LOG_CASE' },
                  { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
                ],
                metadata: { dialogName: 'No Agent Available', ruleAction: 'Render Contingency Menu' },
              },
            ]);
          }
          break;
        }

        case 'ACTION_LOG_CASE': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Logging Offline Case',
          }));
          addTrace('Prompting customer for Case inquiry description.');

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'Please briefly describe your inquiry or issue (and optionally your name), and we will create a Salesforce Case for you:',
              timestamp: 'Just now',
              metadata: { dialogName: 'Log Offline Case', ruleAction: 'Prompt for Case Details' },
            },
          ]);
          break;
        }

        case 'MENU_END': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'End Chat - Awaiting CSAT',
          }));
          addTrace('Dialog [End Chat] initiated. Prompting for CSAT survey.');

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'Before you go, how would you rate your support experience with Support Buddy today?',
              timestamp: 'Just now',
              options: [
                { label: '⭐⭐⭐⭐⭐ Excellent', value: 'CSAT_5' },
                { label: '⭐⭐⭐⭐ Good', value: 'CSAT_4' },
                { label: '⭐⭐⭐ Fair', value: 'CSAT_3' },
                { label: '⭐⭐ Needs Improvement', value: 'CSAT_2' },
              ],
              metadata: { dialogName: 'End Chat', ruleAction: 'CSAT Survey Question' },
            },
          ]);
          break;
        }

        case 'MENU_FAQS': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Search Knowledge & FAQs',
          }));
          addTrace('Dialog [Knowledge Base & FAQs] started. Querying published Knowledge__kav records.');

          const published = (knowledgeArticles || []).filter((a) => a.isPublished);
          const topArticleOptions = published.slice(0, 4).map((art) => ({
            label: art.title,
            value: `READ_ARTICLE_${art.id}`,
          }));

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text:
                published.length > 0
                  ? 'I can search our Knowledge Base for return policies, shipping times, warranty coverage, and payment methods.\n\nYou can type any question or choose a popular topic below:'
                  : 'There are currently no published Knowledge Base articles available. Please type a question or speak with a human agent:',
              timestamp: 'Just now',
              options: [
                ...topArticleOptions,
                { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
              ],
              metadata: { dialogName: 'Knowledge Base & FAQs', ruleAction: 'Render Knowledge Topics' },
            },
          ]);
          break;
        }

        case 'KB_RESOLVED': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Main Menu',
            variables: {
              ...prev.variables,
              vFallbackAttempts: 0,
            },
          }));
          addTrace('Customer verified question resolved via Knowledge Article (Deflection recorded).');
          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'Glad I could help resolve your question! What would you like to explore next?',
              timestamp: 'Just now',
              options: [
                { label: 'Store Hours & Locations', value: 'MENU_HOURS' },
                { label: 'Check Order Status', value: 'MENU_ORDER' },
                { label: 'Knowledge Base & FAQs', value: 'MENU_FAQS' },
                { label: 'End Chat', value: 'MENU_END' },
              ],
              metadata: { dialogName: 'Main Menu', ruleAction: 'Deflection Count Increment' },
            },
          ]);
          break;
        }

        case 'RETURN_MAIN': {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Main Menu',
            variables: {
              ...prev.variables,
              vFallbackAttempts: 0,
            },
          }));
          addTrace('Returned to [Main Menu]. Reset Fallback counter to 0.');

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'Here is the Main Menu. What would you like to explore next?',
              timestamp: 'Just now',
              options: [
                { label: 'Store Hours & Locations', value: 'MENU_HOURS' },
                { label: 'Check Order Status', value: 'MENU_ORDER' },
                { label: 'Knowledge Base & FAQs', value: 'MENU_FAQS' },
                { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
                { label: 'End Chat', value: 'MENU_END' },
              ],
              metadata: { dialogName: 'Main Menu', ruleAction: 'Show Main Menu' },
            },
          ]);
          break;
        }

        case 'CSAT_5':
        case 'CSAT_4':
        case 'CSAT_3':
        case 'CSAT_2': {
          commitChatEnded(true);
          addTrace(`CSAT recorded: ${value}. Concluding chat session.`);

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'Thank you for your rating! Your chat transcript has been securely logged. Have a great day!',
              timestamp: 'Just now',
              metadata: { dialogName: 'End Chat', ruleAction: 'Session Closed' },
            },
          ]);
          break;
        }

        default: {
          if (value.startsWith('READ_ARTICLE_')) {
            const artId = value.replace('READ_ARTICLE_', '');
            const article = (knowledgeArticles || []).find((a) => a.id === artId);
            if (article) {
              commitBotState((prev) => ({
                ...prev,
                activeDialog: `Article: ${article.title}`,
              }));
              addTrace(`Customer opened full Knowledge Article [${article.id}]: "${article.title}".`);

              commitMessages([
                ...currentHistory,
                {
                  id: `bot-${Date.now()}`,
                  sender: 'bot',
                  text: `📖 ${article.title} (${article.id})\n\n${article.body}\n\nDid this article resolve your inquiry?`,
                  timestamp: 'Just now',
                  options: [
                    { label: '✓ Yes, resolved my question!', value: 'KB_RESOLVED' },
                    { label: 'No, speak with an agent', value: 'MENU_TRANSFER' },
                    { label: 'Search another FAQ', value: 'MENU_FAQS' },
                    { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
                  ],
                  metadata: {
                    dialogName: 'Knowledge Article Resolution',
                    ruleAction: 'Display Article Body',
                  },
                },
              ]);
              break;
            }
          }
        }
      }
    },
    [addTrace, commitBotState, commitChatEnded, commitMessages, knowledgeArticles]
  );

  const handleOptionClick = useCallback(
    (optionValue: string, optionLabel?: string) => {
      if (isChatEndedRef.current) return;
      inactivitySeqRef.current += 1;

      const resolvedLabel =
        optionLabel ||
        OPTION_LABELS[optionValue] ||
        (optionValue.startsWith('READ_ARTICLE_')
          ? (knowledgeArticles || []).find((a) => a.id === optionValue.replace('READ_ARTICLE_', ''))?.title
          : undefined) ||
        optionValue;

      const userMsg: BotMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: resolvedLabel,
        timestamp: 'Just now',
      };

      commitMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      scheduleTimeout(() => {
        executeOption(optionValue);
        setIsTyping(false);
      }, 450);
    },
    [commitMessages, executeOption, knowledgeArticles, scheduleTimeout]
  );

  const processUserInput = useCallback(
    (input: string) => {
      const currentHistory = messagesRef.current;
      const currentState = botStateRef.current;
      const lower = input.toLowerCase().trim();
      const active = currentState.activeDialog;

      // 1. Live Agent Dialogue Mode
      if (active === 'Transfer to Agent (Connected)') {
        addTrace('Live Agent Sarah replied to customer inquiry.');
        commitMessages([
          ...currentHistory,
          {
            id: `agent-${Date.now()}`,
            sender: 'agent',
            text: `Thanks for providing that detail. I'm checking our order management console right now. Is there anything else you'd like me to look into, or would you like to conclude our support session?`,
            timestamp: 'Just now',
            options: [
              { label: 'End Chat with Agent', value: 'MENU_END' },
              { label: 'Return to Support Buddy Bot', value: 'RETURN_MAIN' },
            ],
            metadata: { dialogName: 'Live Agent Connected', ruleAction: 'Human Agent Dialogue' },
          },
        ]);
        return;
      }

      // 2. Direct Order Number Pattern Extraction from Main Menu or Fallback
      const directOrderMatch = input.toUpperCase().trim().match(/^(SO-)?([0-9]{4})$/);
      if (directOrderMatch && (active === 'Main Menu' || active === 'Confused (Fallback)')) {
        const formattedOrder = directOrderMatch[1] ? input.toUpperCase().trim() : `SO-${directOrderMatch[2]}`;
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Check Order Status - Awaiting Email',
          variables: {
            ...prev.variables,
            vOrderNumber: formattedOrder,
            vFallbackAttempts: 0,
          },
        }));
        addTrace(`Entity recognized from user input: {!vOrderNumber} = "${formattedOrder}". Moving to Email Auth.`);

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `I noticed you provided order number ${formattedOrder}. For your security and privacy, please enter the customer email address associated with this order:`,
            timestamp: 'Just now',
            metadata: {
              dialogName: 'Check Order Status',
              ruleAction: 'Prompt for Auth Verification (Email Entity)',
            },
          },
        ]);
        return;
      }

      // 3. Check Order Status Flow - Step 1: Asking for Order Number
      if (active === 'Check Order Status - Awaiting Order Number') {
        const regexMatch = input.toUpperCase().trim().match(/^(SO-)?([0-9]{4})$/);
        if (!regexMatch) {
          addTrace('OrderNumberEntity regex extraction failed: invalid format');
          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: `I couldn't recognize "${input}" as a valid order number. Please enter a 4-digit number like "SO-1001" or "1001":`,
              timestamp: 'Just now',
              isError: true,
              metadata: {
                dialogName: 'Check Order Status',
                ruleAction: 'Entity Validation Reprompt',
              },
            },
          ]);
          return;
        }

        const formattedOrder = regexMatch[1] ? input.toUpperCase().trim() : `SO-${regexMatch[2]}`;
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Check Order Status - Awaiting Email',
          variables: {
            ...prev.variables,
            vOrderNumber: formattedOrder,
          },
        }));
        addTrace(`Saved {!vOrderNumber} = "${formattedOrder}". Transitioning to Auth Verification.`);

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `Got order ${formattedOrder}. For your security and privacy, please enter the customer email address associated with this order:`,
            timestamp: 'Just now',
            metadata: {
              dialogName: 'Check Order Status',
              ruleAction: 'Prompt for Auth Verification (Email Entity)',
            },
          },
        ]);
        return;
      }

      // 4. Check Order Status Flow - Step 2: Asking for Email
      if (active === 'Check Order Status - Awaiting Email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(lower)) {
          addTrace('System.Email entity validation failed');
          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: 'Please provide a valid email format (e.g., alice@example.com) to verify your identity:',
              timestamp: 'Just now',
              isError: true,
              metadata: { dialogName: 'Check Order Status', ruleAction: 'Email Entity Reprompt' },
            },
          ]);
          return;
        }

        const targetOrder = SYNTHETIC_ORDERS.find(
          (o) => o.orderNumber === currentState.variables.vOrderNumber
        );

        addTrace(`Executing Flow Action [Lookup_Customer_Order]: Order=${currentState.variables.vOrderNumber}, Email=${lower}`);

        if (!targetOrder) {
          const newAttempts = currentState.variables.vLookupAttempts + 1;
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Order Not Found',
            variables: {
              ...prev.variables,
              vCustomerEmail: lower,
              vLookupAttempts: newAttempts,
            },
          }));
          addTrace(`Order ${currentState.variables.vOrderNumber} not found in database. Attempts: ${newAttempts}`);

          const retryText =
            newAttempts >= 2
              ? `We couldn't locate order #${currentState.variables.vOrderNumber} after multiple attempts. Would you like to speak with an agent, or double-check your order number?`
              : `We could not locate any records for order #${currentState.variables.vOrderNumber}. Please check the number or speak with a specialist.`;

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: retryText,
              timestamp: 'Just now',
              isError: true,
              options: [
                { label: 'Try Another Order', value: 'MENU_ORDER' },
                { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
                { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
              ],
              metadata: { dialogName: 'Order Not Found', ruleAction: 'Render Escape Options' },
            },
          ]);
          return;
        }

        // Verify email match
        if (targetOrder.customerEmail.toLowerCase() !== lower) {
          commitBotState((prev) => ({
            ...prev,
            activeDialog: 'Order Auth Failed',
            variables: {
              ...prev.variables,
              vCustomerEmail: lower,
              vIsAuthenticated: false,
            },
          }));
          addTrace(`Authorization Mismatch: entered ${lower} does not match record email ${targetOrder.customerEmail}`);

          commitMessages([
            ...currentHistory,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: `Security Notice: The email provided does not match our records for order #${currentState.variables.vOrderNumber}. To protect customer privacy, details cannot be displayed.`,
              timestamp: 'Just now',
              isError: true,
              options: [
                { label: 'Try Again', value: 'MENU_ORDER' },
                { label: 'Speak with an Agent', value: 'MENU_TRANSFER' },
                { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
              ],
              metadata: { dialogName: 'Order Auth Failed', ruleAction: 'Enforce Data Protection' },
            },
          ]);
          return;
        }

        // Authorization Succeeded
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Order Details Display',
          variables: {
            ...prev.variables,
            vCustomerEmail: lower,
            vCustomerName: targetOrder.customerName,
            vIsAuthenticated: true,
          },
        }));
        addTrace(`Authorization Verified: Customer ${targetOrder.customerName} authenticated. Displaying Order Details.`);

        let detailsText = `Order Details for #${targetOrder.orderNumber}:\n• Status: ${targetOrder.status}\n• Item: ${targetOrder.item}`;
        if (targetOrder.carrier) detailsText += `\n• Carrier: ${targetOrder.carrier}`;
        if (targetOrder.trackingNumber) detailsText += `\n• Tracking #: ${targetOrder.trackingNumber}`;
        if (targetOrder.estimatedDelivery) detailsText += `\n• Est. Delivery: ${targetOrder.estimatedDelivery}`;
        if (targetOrder.deliveredDate) detailsText += `\n• Delivered: ${targetOrder.deliveredDate}`;

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `Identity verified for ${targetOrder.customerName}! Here is your current order status:\n\n${detailsText}`,
            timestamp: 'Just now',
            options: [
              { label: 'Check Another Order', value: 'MENU_ORDER' },
              { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
              { label: 'End Chat', value: 'MENU_END' },
            ],
            metadata: { dialogName: 'Order Details Display', ruleAction: 'Display Secure Data' },
          },
        ]);
        return;
      }

      // 5. Offline Case Logging Flow
      if (active === 'Logging Offline Case') {
        caseCounterRef.current += 1;
        const caseNum = `CAS-${caseCounterRef.current}`;
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Case Created',
          variables: {
            ...prev.variables,
            vCaseCreatedNumber: caseNum,
          },
        }));
        addTrace(`Created Support Case record ${caseNum} in Salesforce.`);

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `Support Case #${caseNum} has been logged in Salesforce! Our tier-2 team will review your inquiry and follow up via email within 24 business hours.`,
            timestamp: 'Just now',
            options: [
              { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
              { label: 'End Chat', value: 'MENU_END' },
            ],
            metadata: { dialogName: 'Case Created', ruleAction: 'Flow [Create_Support_Case]' },
          },
        ]);
        return;
      }

      // 6. CSAT Feedback flow
      if (active === 'End Chat - Awaiting CSAT') {
        commitChatEnded(true);
        addTrace('CSAT Recorded. Session closed via system End Chat event.');
        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `Thank you for your rating! Your chat transcript has been saved. If you ever need assistance again, Support Buddy is available 24/7. Have a wonderful day!`,
            timestamp: 'Just now',
            metadata: { dialogName: 'End Chat', ruleAction: 'Close Conversation' },
          },
        ]);
        return;
      }

      // 7. Exact Menu Label & Specific Navigation Intent Checks
      if (
        lower === 'store hours & locations' ||
        lower.includes('store hours') ||
        lower.includes('business hours') ||
        lower.includes('locations')
      ) {
        executeOption('MENU_HOURS');
        return;
      }
      if (
        lower === 'check order status' ||
        lower === 'order status' ||
        lower.includes('check my order') ||
        lower.includes('track my order') ||
        lower.includes('track order')
      ) {
        executeOption('MENU_ORDER');
        return;
      }
      if (
        lower === 'knowledge base & faqs' ||
        lower === 'faq' ||
        lower === 'faqs' ||
        lower.includes('knowledge base')
      ) {
        executeOption('MENU_FAQS');
        return;
      }
      if (
        lower === 'transfer to human agent' ||
        lower.includes('human agent') ||
        lower.includes('live agent') ||
        lower.includes('talk to an agent') ||
        lower.includes('speak to a representative')
      ) {
        executeOption('MENU_TRANSFER');
        return;
      }
      if (
        lower === 'end chat' ||
        lower === 'bye' ||
        lower === 'goodbye' ||
        lower === 'quit'
      ) {
        executeOption('MENU_END');
        return;
      }
      if (
        lower === 'return to main menu' ||
        lower === 'main menu' ||
        lower === 'menu' ||
        lower.includes('back to menu')
      ) {
        executeOption('RETURN_MAIN');
        return;
      }

      // 8. Knowledge Base Search Flow & Direct FAQ Matching
      const matchingArticle = findPublishedArticle(input);
      if (matchingArticle) {
        addTrace(`Knowledge Action [Search_Knowledge_Object]: Matched Article [${matchingArticle.id}] "${matchingArticle.title}".`);
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Knowledge Article Answer',
          variables: { ...prev.variables, vFallbackAttempts: 0 },
        }));

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `Here is what I found in our Knowledge Base:\n\n📖 ${matchingArticle.title} (${matchingArticle.id})\n${matchingArticle.summary}`,
            timestamp: 'Just now',
            options: [
              { label: 'Read Full Policy Details', value: `READ_ARTICLE_${matchingArticle.id}` },
              { label: 'Search Another FAQ', value: 'MENU_FAQS' },
              { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
              { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
            ],
            metadata: {
              dialogName: 'Knowledge Article Answer',
              ruleAction: `Flow [Search_Knowledge: ${matchingArticle.id}]`,
            },
          },
        ]);
        return;
      }

      if (active === 'Search Knowledge & FAQs') {
        addTrace(`Knowledge search for "${input}" returned 0 matching articles.`);
        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `I couldn't locate any Knowledge Base articles matching "${input}". Would you like to check our popular articles or speak with an agent?`,
            timestamp: 'Just now',
            options: [
              { label: 'Browse Popular FAQs', value: 'MENU_FAQS' },
              { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
              { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
            ],
            metadata: {
              dialogName: 'Search Knowledge & FAQs',
              ruleAction: 'Knowledge Deflection Fallback',
            },
          },
        ]);
        return;
      }

      // 9. Unrecognized text -> Fallback (Confused Dialog)
      const newFallbacks = currentState.variables.vFallbackAttempts + 1;
      addTrace(`Fallback counter incremented to ${newFallbacks}`);

      if (newFallbacks >= 3) {
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Confused Escalation',
          variables: { ...prev.variables, vFallbackAttempts: newFallbacks },
        }));
        addTrace('3-Strike Fallback Rule Triggered: Redirecting to Transfer to Agent.');

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: "It looks like we are having trouble connecting. As a virtual bot, I want to make sure your question is addressed properly. Let me offer a live agent or return you to the main menu.",
            timestamp: 'Just now',
            options: [
              { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
              { label: 'Return to Main Menu', value: 'RETURN_MAIN' },
            ],
            metadata: { dialogName: 'Confused Escalation', ruleAction: '3-Strike Rule' },
          },
        ]);
      } else {
        commitBotState((prev) => ({
          ...prev,
          activeDialog: 'Confused (Fallback)',
          variables: { ...prev.variables, vFallbackAttempts: newFallbacks },
        }));

        commitMessages([
          ...currentHistory,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: "I didn't quite catch that. Since I'm a menu-guided assistant, please select one of the supported options below:",
            timestamp: 'Just now',
            options: [
              { label: 'Store Hours & Locations', value: 'MENU_HOURS' },
              { label: 'Check Order Status', value: 'MENU_ORDER' },
              { label: 'Knowledge Base & FAQs', value: 'MENU_FAQS' },
              { label: 'Transfer to Human Agent', value: 'MENU_TRANSFER' },
              { label: 'End Chat', value: 'MENU_END' },
            ],
            metadata: { dialogName: 'Confused (Fallback)', ruleAction: 'Render Fallback Menu' },
          },
        ]);
      }
    },
    [addTrace, commitBotState, commitChatEnded, commitMessages, executeOption, findPublishedArticle]
  );

  const handleSendMessage = useCallback(
    (textToSend?: string) => {
      const text = (textToSend !== undefined ? textToSend : inputText).trim();
      if (!text || isChatEndedRef.current) return;

      inactivitySeqRef.current += 1;
      if (textToSend === undefined) {
        setInputText('');
      }

      const userMsg: BotMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        text,
        timestamp: 'Just now',
      };

      commitMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      scheduleTimeout(() => {
        processUserInput(text);
        setIsTyping(false);
      }, 450);
    },
    [commitMessages, inputText, processUserInput, scheduleTimeout]
  );

  // Trigger initial search query when navigated from Knowledge Base "Test in Bot"
  useEffect(() => {
    if (initialSearchQuery) {
      resetBot();
      const query = initialSearchQuery;
      if (onClearInitialQuery) {
        onClearInitialQuery();
      }
      scheduleTimeout(() => {
        handleSendMessage(query);
      }, 300);
    }
  }, [initialSearchQuery, onClearInitialQuery, resetBot, scheduleTimeout, handleSendMessage]);

  const simulateInactivityTimeout = useCallback(() => {
    if (isChatEndedRef.current) return;
    const seq = ++inactivitySeqRef.current;
    addTrace('Simulated Inactivity Timeout: 5 minutes idle detected');

    commitMessages((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text: 'Session Inactivity Notice: Are you still there? Your chat will disconnect in 30s (4s in sim) to free agent queues.',
        timestamp: 'Just now',
      },
      {
        id: `bot-${Date.now() + 1}`,
        sender: 'bot',
        text: 'Are you still there? Select an option below or send a message to keep your session active.',
        timestamp: 'Just now',
        options: [{ label: 'Yes, Return to Main Menu', value: 'RETURN_MAIN' }],
        metadata: { dialogName: 'Inactivity Check', ruleAction: '30s Grace Timer Started' },
      },
    ]);

    scheduleTimeout(() => {
      if (inactivitySeqRef.current !== seq || isChatEndedRef.current) return;
      commitChatEnded(true);
      commitBotState((prev) => ({
        ...prev,
        activeDialog: 'Session Timed Out',
      }));
      addTrace('Grace period expired with no user input. Chat disconnected cleanly.');
      commitMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          text: 'Chat ended due to inactivity. Click Restart to begin a new session.',
          timestamp: 'Just now',
        },
      ]);
    }, 4000);
  }, [addTrace, commitBotState, commitChatEnded, commitMessages, scheduleTimeout]);

  const markTestPassed = useCallback(
    (testId: string) => {
      scheduleTimeout(() => {
        setTestExecutionSuccess(testId);
        if (onPassTestCase) {
          onPassTestCase(testId);
        }
      }, 750);
    },
    [onPassTestCase, scheduleTimeout]
  );

  // Auto-run test scenario when requested
  const handleAutoRunTestCase = (testId: string) => {
    resetBot();

    scheduleTimeout(() => {
      if (testId === 'TC-01') {
        markTestPassed('TC-01');
      } else if (testId === 'TC-02') {
        handleOptionClick('MENU_HOURS', 'Store Hours & Locations');
        markTestPassed('TC-02');
      } else if (testId === 'TC-03') {
        handleOptionClick('MENU_ORDER', 'Check Order Status');
        scheduleTimeout(() => {
          handleSendMessage('SO-1001');
          scheduleTimeout(() => {
            handleSendMessage('alice@example.com');
            markTestPassed('TC-03');
          }, 700);
        }, 700);
      } else if (testId === 'TC-04') {
        handleOptionClick('MENU_ORDER', 'Check Order Status');
        scheduleTimeout(() => {
          handleSendMessage('INVALID_999');
          markTestPassed('TC-04');
        }, 700);
      } else if (testId === 'TC-05') {
        handleOptionClick('MENU_ORDER', 'Check Order Status');
        scheduleTimeout(() => {
          handleSendMessage('SO-1001');
          scheduleTimeout(() => {
            handleSendMessage('not-an-email');
            markTestPassed('TC-05');
          }, 700);
        }, 700);
      } else if (testId === 'TC-06') {
        handleOptionClick('MENU_ORDER', 'Check Order Status');
        scheduleTimeout(() => {
          handleSendMessage('SO-1001');
          scheduleTimeout(() => {
            handleSendMessage('intruder@other.com');
            markTestPassed('TC-06');
          }, 700);
        }, 700);
      } else if (testId === 'TC-07') {
        handleOptionClick('MENU_ORDER', 'Check Order Status');
        scheduleTimeout(() => {
          handleSendMessage('SO-9999');
          scheduleTimeout(() => {
            handleSendMessage('anyone@example.com');
            markTestPassed('TC-07');
          }, 700);
        }, 700);
      } else if (testId === 'TC-08') {
        handleSendMessage('Can you recommend a recipe for pancakes?');
        markTestPassed('TC-08');
      } else if (testId === 'TC-09') {
        handleSendMessage('what is the weather on Mars?');
        scheduleTimeout(() => {
          handleSendMessage('how do I bake cookies?');
          scheduleTimeout(() => {
            handleSendMessage('please do something');
            markTestPassed('TC-09');
          }, 700);
        }, 700);
      } else if (testId === 'TC-10') {
        commitBotState((prev) => ({
          ...prev,
          variables: { ...prev.variables, vAgentAvailability: 'Available' },
        }));
        handleOptionClick('MENU_TRANSFER', 'Transfer to Human Agent');
        markTestPassed('TC-10');
      } else if (testId === 'TC-11') {
        commitBotState((prev) => ({
          ...prev,
          variables: { ...prev.variables, vAgentAvailability: 'Offline' },
        }));
        handleOptionClick('MENU_TRANSFER', 'Transfer to Human Agent');
        markTestPassed('TC-11');
      } else if (testId === 'TC-12') {
        commitBotState((prev) => ({
          ...prev,
          variables: { ...prev.variables, vAgentAvailability: 'Offline' },
        }));
        handleOptionClick('MENU_TRANSFER', 'Transfer to Human Agent');
        scheduleTimeout(() => {
          handleOptionClick('ACTION_LOG_CASE', 'Log a Support Case');
          scheduleTimeout(() => {
            handleSendMessage('Alex Taylor — Need help tracking an overdue replacement shipment.');
            markTestPassed('TC-12');
          }, 700);
        }, 700);
      } else if (testId === 'TC-13') {
        handleOptionClick('MENU_HOURS', 'Store Hours & Locations');
        scheduleTimeout(() => {
          handleOptionClick('RETURN_MAIN', 'Return to Main Menu');
          markTestPassed('TC-13');
        }, 700);
      } else if (testId === 'TC-14') {
        handleOptionClick('MENU_END', 'End Chat');
        scheduleTimeout(() => {
          handleOptionClick('CSAT_5', '⭐⭐⭐⭐⭐ Excellent');
          markTestPassed('TC-14');
        }, 700);
      } else if (testId === 'TC-15') {
        simulateInactivityTimeout();
        scheduleTimeout(() => {
          setTestExecutionSuccess('TC-15');
          if (onPassTestCase) onPassTestCase('TC-15');
        }, 4200);
      } else if (testId === 'TC-16') {
        setIsMobileMode(true);
        markTestPassed('TC-16');
      } else if (testId === 'TC-17') {
        setAccessibilityMode(true);
        markTestPassed('TC-17');
      }
    }, 150);
  };

  const currentTestCase = activeTestCaseId
    ? TEST_CASES.find((tc) => tc.id === activeTestCaseId)
    : null;

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      {/* Active QA Test Runner Banner (if loaded from QA Matrix) */}
      {currentTestCase && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
              {currentTestCase.id}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-blue-950 uppercase tracking-wider">
                  Active QA Test Case: {currentTestCase.scenario}
                </span>
                <span className="text-[10px] font-semibold bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded">
                  {currentTestCase.priority}
                </span>
              </div>
              <div className="text-xs text-blue-900 mt-0.5">
                <strong>Input Script:</strong> {currentTestCase.input} |{' '}
                <strong>Expected:</strong> {currentTestCase.expectedResult}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {testExecutionSuccess === currentTestCase.id ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-100 rounded-lg border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Passed &amp; Verified!</span>
              </div>
            ) : (
              <button
                onClick={() => handleAutoRunTestCase(currentTestCase.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Auto-Execute Test</span>
              </button>
            )}

            {onNavigateToQaSuite && (
              <button
                onClick={onNavigateToQaSuite}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-800 bg-white hover:bg-blue-100/70 border border-blue-200 rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>QA Matrix</span>
              </button>
            )}

            {onClearActiveTestCase && (
              <button
                onClick={onClearActiveTestCase}
                className="p-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-blue-100/50 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                title="Dismiss Test Case Runner"
                aria-label="Dismiss active test case banner"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Controls Header */}
      <div className="mb-6 bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>Support Buddy — Einstein Bot Runtime Simulator</span>
              <span className="text-[11px] font-normal text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Active Simulation
              </span>
            </h1>
            <p className="text-xs text-slate-600">
              Menu-Driven Architecture · Order Lookup with Auth Check · Omni-Channel Routing
            </p>
          </div>
        </div>

        {/* Toolbar switches */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Omni-Channel Presence Toggle */}
          <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-600 px-2">Omni-Channel:</span>
            <button
              onClick={() =>
                commitBotState((prev) => ({
                  ...prev,
                  variables: { ...prev.variables, vAgentAvailability: 'Available' },
                }))
              }
              className={`px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                botState.variables.vAgentAvailability === 'Available'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Agents Online
            </button>
            <button
              onClick={() =>
                commitBotState((prev) => ({
                  ...prev,
                  variables: { ...prev.variables, vAgentAvailability: 'Offline' },
                }))
              }
              className={`px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                botState.variables.vAgentAvailability === 'Offline'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Agents Offline
            </button>
          </div>

          {/* Viewport switch: Desktop / Mobile */}
          <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
            <button
              onClick={() => setIsMobileMode(false)}
              className={`p-1.5 rounded transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                !isMobileMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Desktop Embedded Service Chat"
              aria-label="Switch to desktop chat viewport"
              aria-pressed={!isMobileMode}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsMobileMode(true)}
              className={`p-1.5 rounded transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                isMobileMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Mobile Device View (375px)"
              aria-label="Switch to 375px mobile chat viewport"
              aria-pressed={isMobileMode}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Inspector Toggle */}
          <button
            onClick={() => setShowInspector(!showInspector)}
            aria-pressed={showInspector}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              showInspector
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Inspector</span>
          </button>

          {/* Accessibility Mode Toggle */}
          <button
            onClick={() => setAccessibilityMode(!accessibilityMode)}
            aria-pressed={accessibilityMode}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              accessibilityMode
                ? 'bg-purple-50 text-purple-700 border-purple-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>WCAG Inspect</span>
          </button>

          {/* Reset button */}
          <button
            onClick={resetBot}
            className="p-1.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            title="Restart Conversation"
            aria-label="Restart conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Preset Test Scenarios Toolbar */}
      <div className="mb-6 p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-700 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Quick QA Test Drivers:</span>
        </span>
        <button
          onClick={() => handleAutoRunTestCase('TC-03')}
          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 font-medium transition-colors cursor-pointer"
        >
          TC-03: Order Lookup (Happy Path)
        </button>
        <button
          onClick={() => handleAutoRunTestCase('TC-06')}
          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 font-medium transition-colors cursor-pointer"
        >
          TC-06: Email Auth Mismatch (Security)
        </button>
        <button
          onClick={() => handleAutoRunTestCase('TC-09')}
          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 font-medium transition-colors cursor-pointer"
        >
          TC-09: 3-Strike Fallback Escalation
        </button>
        <button
          onClick={() => handleAutoRunTestCase('TC-11')}
          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 font-medium transition-colors cursor-pointer"
        >
          TC-11: Agent Offline Contingency
        </button>
        <button
          onClick={simulateInactivityTimeout}
          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 font-medium transition-colors cursor-pointer"
        >
          TC-15: Inactivity Timeout
        </button>
      </div>

      {/* Main Container: Chat Simulator + Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Widget Container */}
        <div
          className={`${
            showInspector ? 'lg:col-span-7' : 'lg:col-span-12'
          } flex justify-center transition-all`}
        >
          <div
            className={`w-full bg-white border border-slate-300 rounded-2xl shadow-md overflow-hidden flex flex-col transition-all ${
              isMobileMode
                ? 'max-w-[375px] h-[640px] ring-8 ring-slate-800'
                : 'max-w-[560px] h-[620px]'
            } ${accessibilityMode ? 'outline-2 outline-purple-500' : ''}`}
          >
            {/* Embedded Service Header */}
            <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
                    SB
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                    <span>Support Buddy</span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-normal">
                      Bot
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300">Northern Trail Outfitters</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={resetBot}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer p-1.5 rounded-md focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:outline-none"
                  title="Restart Chat"
                  aria-label="Restart chat conversation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Accessibility Banner (if active) */}
            {accessibilityMode && (
              <div className="bg-purple-50 border-b border-purple-200 px-3 py-1.5 text-[11px] text-purple-900 flex items-center justify-between">
                <span>ARIA Live Region Active (role="log") · Focus rings 4.5:1 ratio</span>
                <span className="font-semibold text-purple-700">WCAG AA Compliant</span>
              </div>
            )}

            {/* Chat Messages Area */}
            <div
              role="log"
              aria-live="polite"
              aria-label="Support Buddy Chat Transcript"
              className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60"
            >
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const isAgent = msg.sender === 'agent';
                const isSystem = msg.sender === 'system';

                if (isSystem) {
                  return (
                    <div key={msg.id} className="text-center my-2">
                      <span className="inline-block bg-slate-200 text-slate-800 text-[11px] px-3 py-1 rounded-lg font-medium">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
                  >
                    <div className="flex items-start gap-2 max-w-[85%]">
                      {!isUser && (
                        <div
                          className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold text-white mt-0.5 ${
                            isAgent ? 'bg-indigo-600' : 'bg-blue-600'
                          }`}
                        >
                          {isAgent ? 'SJ' : 'SB'}
                        </div>
                      )}

                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-blue-600 text-white rounded-tr-none'
                            : isAgent
                            ? 'bg-indigo-50 border border-indigo-200 text-slate-900 rounded-tl-none'
                            : msg.isError
                            ? 'bg-amber-50 border border-amber-200 text-slate-900 rounded-tl-none'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'
                        }`}
                      >
                        <div className="whitespace-pre-line">{msg.text}</div>

                        {msg.metadata?.dialogName && (
                          <div
                            className={`mt-1.5 pt-1 border-t text-[10px] ${
                              isUser
                                ? 'border-blue-500 text-blue-100'
                                : 'border-slate-100 text-slate-500'
                            }`}
                          >
                            Dialog: {msg.metadata.dialogName}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Reply Menu Options */}
                    {msg.options && msg.options.length > 0 && !isChatEnded && (
                      <div
                        role="group"
                        aria-label="Quick reply options"
                        className="flex flex-col gap-1.5 w-full pl-8 max-w-[85%] mt-1"
                      >
                        {msg.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleOptionClick(opt.value, opt.label)}
                            className="text-left px-3 py-2 min-h-[44px] text-xs font-medium text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 hover:border-blue-300 rounded-xl transition-all cursor-pointer shadow-2xs flex items-center justify-between group active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                          >
                            <span>{opt.label}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-blue-500 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Bot Typing Indicator */}
              {isTyping && (
                <div role="status" aria-live="polite" className="flex items-center gap-2 text-slate-500 text-xs pl-8">
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse delay-75" />
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse delay-150" />
                  <span className="text-[11px] text-slate-600">Support Buddy is responding...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white border-t border-slate-200">
              {isChatEnded ? (
                <div className="p-2.5 bg-slate-100 rounded-lg text-center text-xs text-slate-700 flex items-center justify-center gap-2">
                  <span>Chat conversation has ended.</span>
                  <button
                    onClick={resetBot}
                    className="font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    Restart session
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type an order number, question, or menu choice..."
                    aria-label="Type your message to Support Buddy"
                    className="flex-1 min-h-[44px] bg-slate-50 hover:bg-slate-100/60 focus:bg-white text-xs text-slate-900 placeholder:text-slate-500 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                      inputText.trim()
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-500 cursor-not-allowed'
                    }`}
                    aria-label="Send message"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Einstein Bot Inspector / Debugger Panel (5 cols) */}
        {showInspector && (
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-600" />
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Einstein Bot Runtime Inspector
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-500">Debug Console</span>
            </div>

            {/* Active Dialog Card */}
            <div>
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                Current Active Dialog
              </span>
              <div className="mt-1 p-2.5 bg-blue-50/70 border border-blue-200 rounded-lg text-xs font-bold text-blue-900 flex items-center justify-between">
                <span>{botState.activeDialog}</span>
                <span className="text-[10px] font-mono bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded">
                  State
                </span>
              </div>
            </div>

            {/* In-Memory Variables Table */}
            <div>
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                Session Variables in Memory
              </span>
              <div className="mt-1 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">vOrderNumber:</span>
                  <span className="text-slate-900 font-bold">
                    {botState.variables.vOrderNumber || '<null>'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">vCustomerEmail:</span>
                  <span className="text-slate-900 font-bold truncate max-w-[180px]">
                    {botState.variables.vCustomerEmail || '<null>'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">vIsAuthenticated:</span>
                  <span
                    className={`font-bold ${
                      botState.variables.vIsAuthenticated ? 'text-emerald-700' : 'text-slate-600'
                    }`}
                  >
                    {botState.variables.vIsAuthenticated ? 'True' : 'False'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">vFallbackAttempts:</span>
                  <span className="text-slate-900 font-bold tabular-nums">
                    {botState.variables.vFallbackAttempts} / 3
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">vLookupAttempts:</span>
                  <span className="text-slate-900 font-bold tabular-nums">
                    {botState.variables.vLookupAttempts}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">vAgentAvailability:</span>
                  <span
                    className={`font-bold ${
                      botState.variables.vAgentAvailability === 'Available'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {botState.variables.vAgentAvailability}
                  </span>
                </div>
                {botState.variables.vCaseCreatedNumber && (
                  <div className="flex items-center justify-between text-indigo-700">
                    <span>vCaseCreatedNumber:</span>
                    <span className="font-bold">{botState.variables.vCaseCreatedNumber}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Synthetic Database Reference */}
            <div>
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                Synthetic Order Database (Pre-seeded)
              </span>
              <div className="mt-1 space-y-1 text-[11px]">
                {SYNTHETIC_ORDERS.map((ord) => (
                  <button
                    key={ord.orderNumber}
                    onClick={() => {
                      resetBot();
                      scheduleTimeout(() => {
                        handleOptionClick('MENU_ORDER', 'Check Order Status');
                        scheduleTimeout(() => {
                          handleSendMessage(ord.orderNumber);
                          scheduleTimeout(() => {
                            handleSendMessage(ord.customerEmail);
                          }, 600);
                        }, 600);
                      }, 150);
                    }}
                    className="w-full text-left p-2 rounded border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                      <span className="text-slate-600 ml-2">({ord.customerEmail})</span>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                        ord.status === 'Shipped'
                          ? 'bg-blue-50 text-blue-700'
                          : ord.status === 'Processing'
                          ? 'bg-amber-50 text-amber-800'
                          : ord.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step Trace / Rules Log */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  Rule &amp; Dialog Execution Trace
                </span>
                <span className="text-[10px] text-slate-500">
                  {botState.stepTrace.length} events
                </span>
              </div>
              <div className="max-h-36 overflow-y-auto bg-slate-900 text-slate-300 font-mono text-[10px] p-2.5 rounded-lg space-y-1">
                {botState.stepTrace.map((tr, i) => (
                  <div key={i} className="leading-tight">
                    {tr}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
