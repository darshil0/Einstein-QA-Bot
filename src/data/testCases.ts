import { TestCase } from '../types';

export const ACCEPTANCE_CRITERIA = [
  'Bot must transparently identify itself as an automated bot in the very first greeting.',
  'Main Menu must provide immediate 1-click access to Store Hours, Order Status, Knowledge Base & FAQs, Agent Transfer, and End Chat.',
  'Order status lookup must enforce customer identity verification (email match) prior to revealing shipment details or tracking numbers.',
  'Invalid order formats and unrecognized inputs must trigger user-friendly reprompts with an escalation escape hatch after 3 retries.',
  'Agent handoff must support both states: seamless queue transfer when agents are online, and offline case logging when agents are away.',
  'Every sub-dialog must offer an intuitive loop back to the Main Menu without requiring page reloads.',
  'Interface must be WCAG 2.1 AA compliant (ARIA live chat region, 4.5:1 text contrast, accessible touch targets >= 44px).',
];

export const REGRESSION_CHECKLIST = [
  { item: 'Bot identity disclosure message renders on initial session start', critical: true },
  { item: 'Main menu options are visible and selectable', critical: true },
  { item: 'Store hours and location static info renders accurately', critical: false },
  { item: 'Order status lookup with valid order # and matching email returns details', critical: true },
  { item: 'Order status lookup with mismatched email returns security warning and suppresses details', critical: true },
  { item: 'Invalid order number format reprompts with sample format (SO-XXXX)', critical: true },
  { item: 'Non-existent order # displays "Order not found" with retry/agent options', critical: true },
  { item: 'Unrecognized user input triggers Fallback (Confused) dialog', critical: true },
  { item: 'Three consecutive fallbacks escalates to human agent transfer', critical: true },
  { item: 'Agent transfer routes to queue when agents are online', critical: true },
  { item: 'Agent transfer triggers "No Agent Available" & Case creation when agents are offline', critical: true },
  { item: 'User can return to Main Menu from all branch dialogs', critical: true },
  { item: 'Session end prompt collects CSAT rating and terminates session', critical: false },
  { item: 'Mobile viewport (375px) renders buttons and inputs without horizontal overflow', critical: true },
  { item: 'Screen reader aria-live attributes announce bot responses', critical: false },
];

export const TEST_CASES: TestCase[] = [
  {
    id: 'TC-01',
    category: 'Happy Path',
    scenario: 'Bot greeting and explicit bot self-identification',
    preconditions: 'Chat session initiated; fresh visitor session.',
    input: 'Open chat widget',
    expectedResult:
      'Bot identifies itself as "Support Buddy, your virtual assistant / automated bot" and displays 5 Main Menu options.',
    priority: 'P0 (Critical)',
    stepsToRun: ['Initial session load'],
  },
  {
    id: 'TC-02',
    category: 'Happy Path',
    scenario: 'Inquire business hours and physical retail locations',
    preconditions: 'Main Menu displayed.',
    input: 'Select "Store Hours & Locations"',
    expectedResult:
      'Displays weekday/weekend operating hours, San Francisco and New York flagship addresses, and a button to return to Main Menu.',
    priority: 'P1 (High)',
    stepsToRun: ['Click "Store Hours & Locations"'],
  },
  {
    id: 'TC-03',
    category: 'Happy Path',
    scenario: 'Successful order status lookup with valid order number and email',
    preconditions: 'Main Menu displayed; synthetic order SO-1001 exists in database.',
    input: 'Select "Check Order Status" -> Enter "SO-1001" -> Enter "alice@example.com"',
    expectedResult:
      'Displays order status "Shipped", item name, FedEx tracking number, and estimated delivery date.',
    priority: 'P0 (Critical)',
    stepsToRun: ['Click "Check Order Status"', 'Type "SO-1001"', 'Type "alice@example.com"'],
  },
  {
    id: 'TC-04',
    category: 'Invalid Input',
    scenario: 'Malformed order number input format',
    preconditions: 'Bot is in "Check Order Status" dialog asking for order number.',
    input: 'Enter "INVALID_999"',
    expectedResult:
      'Bot identifies invalid format via OrderNumberEntity regex, shows validation reprompt with expected syntax ("e.g., SO-1001 or 1001").',
    priority: 'P1 (High)',
    stepsToRun: ['Click "Check Order Status"', 'Type "INVALID_999"'],
  },
  {
    id: 'TC-05',
    category: 'Invalid Input',
    scenario: 'Malformed email syntax input',
    preconditions: 'Valid order number entered; bot prompts for customer email.',
    input: 'Enter "not-an-email"',
    expectedResult:
      'Bot rejects input via System.Email entity validation, asks user to provide a valid email format (e.g., name@example.com).',
    priority: 'P1 (High)',
    stepsToRun: ['Click "Check Order Status"', 'Type "SO-1001"', 'Type "not-an-email"'],
  },
  {
    id: 'TC-06',
    category: 'Authorization',
    scenario: 'Security check: Mismatched email verification rejection',
    preconditions: 'Order SO-1001 exists with owner alice@example.com.',
    input: 'Enter "SO-1001" -> Enter "intruder@other.com"',
    expectedResult:
      'Bot reports authorization mismatch: "The email does not match order records." No tracking info or order items are exposed.',
    priority: 'P0 (Critical)',
    stepsToRun: ['Click "Check Order Status"', 'Type "SO-1001"', 'Type "intruder@other.com"'],
  },
  {
    id: 'TC-07',
    category: 'Lookup Failure',
    scenario: 'Non-existent synthetic order lookup',
    preconditions: 'Bot in Order Lookup dialog.',
    input: 'Enter "SO-9999" -> Enter "anyone@example.com"',
    expectedResult:
      'Bot informs "Order SO-9999 could not be found." Offers options to try another order number or speak with a live agent.',
    priority: 'P1 (High)',
    stepsToRun: ['Click "Check Order Status"', 'Type "SO-9999"', 'Type "anyone@example.com"'],
  },
  {
    id: 'TC-08',
    category: 'Fallback',
    scenario: 'Unrecognized user utterance in menu-driven bot',
    preconditions: 'Main Menu active.',
    input: 'Type "Can you recommend a recipe for pancakes?"',
    expectedResult:
      'Triggers Confused dialog: "I didn\'t understand. Since I\'m a menu-guided bot, please pick an option below," returning user to Main Menu.',
    priority: 'P1 (High)',
    stepsToRun: ['Type "Can you recommend a recipe for pancakes?"'],
  },
  {
    id: 'TC-09',
    category: 'Fallback',
    scenario: 'Three consecutive unrecognized inputs (Escalation Rule)',
    preconditions: 'Visitor repeatedly inputs unrecognized queries.',
    input: 'Type "blah" -> Type "asdf" -> Type "help please"',
    expectedResult:
      'Bot increments vFallbackAttempts to 3; triggers automatic escalation: "It looks like we are having trouble connecting. Let me connect you with an agent."',
    priority: 'P1 (High)',
    stepsToRun: ['Type "gibberish 1"', 'Type "gibberish 2"', 'Type "gibberish 3"'],
  },
  {
    id: 'TC-10',
    category: 'Agent Handoff',
    scenario: 'Escalation to live agent when support agents are online',
    preconditions: 'Omni-Channel agent is set to "Available - Chat".',
    input: 'Select "Transfer to Human Agent"',
    expectedResult:
      'Bot messages "Transferring you to an available specialist...", joins chat queue, and transitions conversation to Agent Sarah.',
    priority: 'P0 (Critical)',
    stepsToRun: ['Set Agent Status: Available', 'Click "Transfer to Human Agent"'],
  },
  {
    id: 'TC-11',
    category: 'Agent Handoff',
    scenario: 'Agent transfer request when all agents are offline',
    preconditions: 'Omni-Channel agents set to "Offline / Away".',
    input: 'Select "Transfer to Human Agent"',
    expectedResult:
      'Bot triggers "No Agent Available" dialog: "All agents are currently offline." Presents options to log an offline Case or return to menu.',
    priority: 'P0 (Critical)',
    stepsToRun: ['Set Agent Status: Offline', 'Click "Transfer to Human Agent"'],
  },
  {
    id: 'TC-12',
    category: 'Agent Handoff',
    scenario: 'Self-service offline Case creation when agents are unavailable',
    preconditions: 'No Agent Available dialog active.',
    input: 'Select "Log a Support Case" -> Enter Name "Alex Taylor" & Details',
    expectedResult:
      'Generates synthetic Case number (e.g. CAS-49102), confirms follow-up within 24 hours, and returns user to Main Menu.',
    priority: 'P1 (High)',
    stepsToRun: ['Set Agent Status: Offline', 'Click "Transfer to Human Agent"', 'Click "Log a Support Case"'],
  },
  {
    id: 'TC-13',
    category: 'Navigation',
    scenario: 'Return to Main Menu from deeply nested dialog',
    preconditions: 'Inside Store Hours or Order Status lookup dialog.',
    input: 'Click "Return to Main Menu"',
    expectedResult:
      'Bot resets current sub-dialog flow and displays the initial 5 Main Menu buttons without duplicate greetings.',
    priority: 'P1 (High)',
    stepsToRun: ['Click "Store Hours & Locations"', 'Click "Return to Main Menu"'],
  },
  {
    id: 'TC-14',
    category: 'Navigation',
    scenario: 'End conversation flow with CSAT survey',
    preconditions: 'Main Menu or sub-dialog active.',
    input: 'Select "End Chat" -> Select "⭐⭐⭐⭐⭐ Excellent"',
    expectedResult:
      'Bot records CSAT rating, sends polite departure message, disables text input box, and concludes session cleanly.',
    priority: 'P2 (Medium)',
    stepsToRun: ['Click "End Chat"', 'Click "⭐⭐⭐⭐⭐ Excellent"'],
  },
  {
    id: 'TC-15',
    category: 'Session Interruption',
    scenario: 'Session inactivity warning and graceful disconnect',
    preconditions: 'User leaves chat idle for simulated timeout period.',
    input: 'Click "Simulate 5-min Inactivity Timeout"',
    expectedResult:
      'Bot issues inactivity prompt: "Are you still there?", waits 30s, then ends session to free queue capacity.',
    priority: 'P2 (Medium)',
    stepsToRun: ['Simulate inactivity timeout'],
  },
  {
    id: 'TC-16',
    category: 'Mobile Usability',
    scenario: 'Mobile viewport touch target and responsive layout check',
    preconditions: 'Viewport toggled to Mobile Mode (375px width).',
    input: 'Interact with all menu buttons and text input on 375px frame',
    expectedResult:
      'All buttons have minimum 44px touch height, text is readable without zooming, no horizontal scroll bar appears, and sticky send bar remains visible.',
    priority: 'P1 (High)',
    stepsToRun: ['Switch to Mobile Frame', 'Verify layout & button tap zones'],
  },
  {
    id: 'TC-17',
    category: 'Accessibility',
    scenario: 'WCAG 2.1 AA screen reader ARIA live region verification',
    preconditions: 'Accessibility inspection overlay enabled.',
    input: 'Inspect DOM structure during bot response',
    expectedResult:
      'Chat transcript uses role="log" and aria-live="polite"; focus rings are clearly visible on buttons; contrast exceeds 4.5:1 ratio.',
    priority: 'P1 (High)',
    stepsToRun: ['Toggle Accessibility View', 'Verify ARIA live logs'],
  },
];
