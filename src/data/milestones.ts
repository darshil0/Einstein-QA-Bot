import { Milestone } from '../types';

export const MILESTONES: Milestone[] = [
  {
    id: 1,
    title: 'Milestone 1: Omni-Channel & Embedded Service Prerequisites',
    badge: 'Infrastructure & Routing',
    objective:
      'Configure the routing backbone in Salesforce Setup before turning on Einstein Bots, ensuring Omni-Channel, a Service Channel, Support Queue, and Presence Status exist.',
    dialogsInvolved: ['System Level (Pre-Bot)'],
    variablesUsed: ['None (Salesforce Setup)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Omni-Channel',
        instructions: [
          'In Salesforce Setup, enter "Omni-Channel" in the Quick Find box and select Omni-Channel Settings.',
          'Select the checkbox "Enable Omni-Channel".',
          'Click Save.',
        ],
        salesforcePath: 'Setup -> Feature Settings -> Service -> Omni-Channel -> Omni-Channel Settings',
      },
      {
        stepNumber: 2,
        title: 'Create Service Channel for Chat/Messaging',
        instructions: [
          'Navigate to Service Channels in Setup.',
          'Click New and set Service Channel Name to "Live_Chat_Channel".',
          'Select Salesforce Object: "Live Chat Transcript" (or "Messaging Session" if using MIAW).',
          'Click Save.',
        ],
        salesforcePath: 'Setup -> Omni-Channel -> Service Channels',
      },
      {
        stepNumber: 3,
        title: 'Create Routing Configuration & Chat Support Queue',
        instructions: [
          'Under Omni-Channel, select Routing Configurations -> Click New.',
          'Set Name to "Chat_Routing", Routing Priority to "1", and Routing Model to "Most Available".',
          'Go to Queues in Setup -> Click New.',
          'Set Label to "Bot Chat Queue", select Queue Name "Bot_Chat_Queue", and assign "Live Chat Transcript" under Supported Objects.',
          'In Queue Members, assign your user account or Support Agent group. Click Save.',
        ],
        salesforcePath: 'Setup -> Users -> Queues',
      },
      {
        stepNumber: 4,
        title: 'Create Presence Status and Assign to Profile',
        instructions: [
          'Under Omni-Channel, select Presence Statuses -> Click New.',
          'Set Status Name to "Available - Chat", select Status Option "Online".',
          'Under Service Channels, add "Live_Chat_Channel" to Selected Channels. Click Save.',
          'Navigate to Profiles -> System Administrator -> Service Presence Statuses Access -> Enable "Available - Chat".',
        ],
        salesforcePath: 'Setup -> Omni-Channel -> Presence Statuses',
      },
    ],
    expectedResult:
      'The Omni-Channel utility widget in the Service Console displays an Online status selector ("Available - Chat") and routes incoming work items to the designated queue.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'Open Service Console app, open the bottom Omni-Channel utility bar.',
        'Verify you can switch status from "Offline" to "Available - Chat" without errors.',
        'Confirm the queue "Bot Chat Queue" appears under Queues in Setup.',
      ],
      commonErrors: [
        {
          error: 'Presence Status does not appear in Omni-Channel dropdown.',
          solution:
            'You must edit your User Profile or assign a Permission Set that has "Service Presence Statuses Access" enabled for that specific status.',
        },
        {
          error: '"Manage Einstein Bots" option is missing in Setup.',
          solution:
            'Confirm the "Service Cloud User" checkbox is checked on your Salesforce User record.',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: Can you open Omni-Channel in the Service Console and toggle to "Available - Chat" without permission errors?',
  },
  {
    id: 2,
    title: 'Milestone 2: Bot Creation, Identity Disclosure & Main Menu',
    badge: 'Core Bot Shell',
    objective:
      'Enable Einstein Bots in Setup, create the menu-driven "Support Buddy" bot shell, configure legal bot identity disclosure in the Welcome dialog, and set up the Main Menu options.',
    dialogsInvolved: ['Welcome', 'Main Menu', 'Transfer to Agent', 'End Chat'],
    variablesUsed: ['None (Direct Menu Routing)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Einstein Bots in Setup',
        instructions: [
          'In Setup, type "Einstein Bots" in Quick Find and select Einstein Bots.',
          'Toggle "Einstein Bots" to Active.',
          'Review and accept the Salesforce Master Subscription Agreement terms.',
        ],
        salesforcePath: 'Setup -> Einstein Bots',
      },
      {
        stepNumber: 2,
        title: 'Create "Support Buddy" Bot via the Wizard',
        instructions: [
          'Click "New Bot" -> Select "Start from Scratch" (Standard Bot).',
          'Set Bot Name: "Support Buddy".',
          'Select Language: English (US).',
          'Select Bot Persona: "Friendly customer support assistant".',
          'Do NOT select Agentforce or generative options; ensure standard Einstein Bot is selected.',
          'Click Next and Finish to open the Einstein Bot Builder.',
        ],
        salesforcePath: 'Setup -> Einstein Bots -> New Bot',
      },
      {
        stepNumber: 3,
        title: 'Configure the "Welcome" System Dialog',
        instructions: [
          'Click on the "Welcome" dialog in the Dialogs panel on the left.',
          'Add a Message Element with mandatory bot self-identification: "Hi there! I am Support Buddy, your virtual assistant. I\'m an automated bot here to help you quickly with store information, order tracking, and support."',
          'Set the Next Step at the bottom of the Welcome dialog to: "Show a menu" or "Redirect to Dialog -> Main Menu".',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Welcome',
      },
      {
        stepNumber: 4,
        title: 'Configure the "Main Menu" Dialog Options',
        instructions: [
          'Select the "Main Menu" dialog.',
          'Add a Question element or Next Step "Show a menu" with the following Menu Options:',
          '1. "Store Hours & Locations"',
          '2. "Check Order Status"',
          '3. "Knowledge Base & FAQs"',
          '4. "Transfer to Human Agent"',
          '5. "End Chat"',
          'Map each menu item to its respective target dialog.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Main Menu',
      },
    ],
    expectedResult:
      'When launching Bot Preview, Support Buddy introduces itself explicitly as an automated bot, then renders five clickable menu choices.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'Click the "Preview" button in the top right of Bot Builder.',
        'Observe the welcome message: verify bot persona disclosure is present.',
        'Verify all 5 menu buttons render cleanly and are clickable.',
      ],
      commonErrors: [
        {
          error: 'Bot says "An error occurred" immediately upon starting.',
          solution:
            'Ensure the Welcome dialog\'s Next Step points to a valid dialog (Main Menu) and that Main Menu has no empty action steps.',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: In the Bot Preview, does Support Buddy clearly identify itself as an automated bot and display the 5 main menu buttons?',
  },
  {
    id: 3,
    title: 'Milestone 3: Informational Static Dialogs (Hours & Locations)',
    badge: 'Static Content',
    objective:
      'Build native informational dialogs for business hours and store locations with structured text and return-to-menu navigation loops.',
    dialogsInvolved: ['Store Hours & Locations', 'Main Menu'],
    variablesUsed: ['None (Static responses)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Create the "Store Hours & Locations" Dialog',
        instructions: [
          'In Bot Builder, click "+" next to Dialogs -> New Dialog.',
          'Name: "Store Hours & Locations" (API Name: Store_Hours_and_Locations).',
          'Set Dialog Intent: Menu-driven (no NLP utterance required).',
          'Click Save.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> New Dialog',
      },
      {
        stepNumber: 2,
        title: 'Add Structured Informational Message Elements',
        instructions: [
          'Add a Message Element for Hours: "Our customer support hours are: Monday – Friday: 8:00 AM – 8:00 PM EST, Saturday: 9:00 AM – 5:00 PM EST. Sunday: Closed (I am available 24/7!)."',
          'Add a second Message Element for Physical Locations: "Flagship Stores: San Francisco: 100 Market St, Suite 400 | New York: 450 Lexington Ave, Floor 12."',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Store Hours and Locations -> Add Element',
      },
      {
        stepNumber: 3,
        title: 'Configure Navigation Loop back to Main Menu',
        instructions: [
          'Set Next Step at the bottom of the dialog to "Show a menu".',
          'Add menu choices: "Return to Main Menu" (redirects to Main Menu) and "Talk to an Agent" (redirects to Transfer to Agent).',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Store Hours and Locations -> Next Step',
      },
    ],
    expectedResult:
      'Selecting "Store Hours & Locations" outputs formatted hours and addresses, followed by a menu to return to the Main Menu or escalate to an agent.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'In Preview, click "Store Hours & Locations".',
        'Verify both message elements render without truncation.',
        'Click "Return to Main Menu" and confirm you loop back cleanly.',
      ],
      commonErrors: [
        {
          error: 'Conversation dead-ends after showing hours.',
          solution:
            'Check the Next Step at the bottom of the dialog; ensure it is not set to "Wait for customer input" without a question handler.',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: Does the Store Hours dialog output the correct info and provide a clear button to return to the Main Menu?',
  },
  {
    id: 4,
    title: 'Milestone 4: Order Status Lookup Dialog & Auth Verification',
    badge: 'Entities & Flow/Action',
    objective:
      'Create custom Entities and Variables for Order Number and Customer Email, build synthetic Flow/Action lookup logic, and enforce authorization checks before exposing customer order status.',
    dialogsInvolved: ['Check Order Status', 'Order Details', 'Order Auth Failed'],
    variablesUsed: ['vOrderNumber (Text)', 'vCustomerEmail (Text)', 'vIsAuthenticated (Boolean)', 'vOrderStatus (Text)'],
    entitiesUsed: ['OrderNumberEntity (Regex: ^(SO-)?[0-9]{4}$)', 'Email (System Entity)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Define Custom Entities and Variables',
        instructions: [
          'In Bot Builder, navigate to Entities in the top navigation bar.',
          'Click New -> Entity Name: "OrderNumberEntity", Extraction Type: Pattern (Regex) -> Regex: ^(SO-)?[0-9]{4}$',
          'Navigate to Variables -> Click New -> Create Text variable "vOrderNumber", Text variable "vCustomerEmail", Text variable "vOrderStatus", and Boolean variable "vIsAuthenticated".',
        ],
        salesforcePath: 'Bot Builder -> Entities & Variables',
      },
      {
        stepNumber: 2,
        title: 'Create "Check Order Status" Question Elements',
        instructions: [
          'Create dialog "Check Order Status".',
          'Add a Question element: "Please enter your 4-digit order number (e.g., SO-1001 or 1001):"',
          'Save answer in Variable: vOrderNumber. Entity: OrderNumberEntity.',
          'Add a second Question element: "For your security and privacy, please enter the email address used when placing this order:"',
          'Save answer in Variable: vCustomerEmail. Entity: System.Email.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Check Order Status',
      },
      {
        stepNumber: 3,
        title: 'Configure Flow Action for Order Verification',
        instructions: [
          'Add an Action element: Select "Flow" -> choose "Lookup_Customer_Order".',
          'Input Parameters: OrderNumber = {!vOrderNumber}, Email = {!vCustomerEmail}.',
          'Output Parameters: IsAuthenticated = {!vIsAuthenticated}, OrderStatus = {!vOrderStatus}, OrderDetails = {!vOrderSummary}.',
          'In synthetic test mode, our simulation evaluates the match against our pre-seeded synthetic database.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Check Order Status -> Action (Flow)',
      },
      {
        stepNumber: 4,
        title: 'Add Rule Condition Branches for Auth Verification',
        instructions: [
          'Add a Rule element: If {!vIsAuthenticated} Equals True -> Redirect to "Order Details Display".',
          'Else If {!vIsAuthenticated} Equals False -> Redirect to "Order Auth Failed".',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Check Order Status -> Rules',
      },
      {
        stepNumber: 5,
        title: 'Build "Order Details Display" and "Order Auth Failed" Dialogs',
        instructions: [
          'In "Order Details Display", add message: "Order #{!vOrderNumber} is currently: {!vOrderStatus}. Summary: {!vOrderSummary}"',
          'In "Order Auth Failed", add message: "Security Notice: The email provided does not match the record for order #{!vOrderNumber}. To protect customer privacy, details cannot be displayed."',
          'Provide options to retry lookup, return to main menu, or transfer to an agent.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Order Details Display / Order Auth Failed',
      },
    ],
    expectedResult:
      'Entering matching order & email (e.g. SO-1001 and alice@example.com) displays order status. Entering mismatched email displays a security error without disclosing confidential order details.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'Test SO-1001 with alice@example.com -> verifies successful status display ("Shipped - FedEx").',
        'Test SO-1001 with wrong@example.com -> verifies security authorization rejection.',
        'Test invalid order format (e.g. "ABC") -> verifies regex entity reprompt.',
      ],
      commonErrors: [
        {
          error: 'Bot accepts invalid order formats like "hello world".',
          solution:
            'Ensure the OrderNumberEntity pattern extraction type is properly bound to the question element with regex validation.',
        },
        {
          error: 'Security failure discloses tracking numbers.',
          solution:
            'Never display output parameters if vIsAuthenticated is False. Branch strictly before rendering summary text.',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: Does the bot require BOTH the order number and email, successfully verifying credentials before showing order info?',
  },
  {
    id: 5,
    title: 'Milestone 5: Error Handling, Retries & Fallback Dialogs',
    badge: 'Resilience & Guardrails',
    objective:
      'Configure the system Fallback (Confused) dialog, implement retry count tracking to prevent infinite loops, and handle invalid syntax gracefully.',
    dialogsInvolved: ['Confused (Fallback)', 'Check Order Status', 'Main Menu'],
    variablesUsed: ['vFallbackCount (Number, default 0)', 'vLookupAttempts (Number, default 0)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Configure the System "Confused" (Fallback) Dialog',
        instructions: [
          'Select the built-in system dialog "Confused" in the Dialog list.',
          'Add a Message Element: "I didn\'t understand your response. Since I\'m a menu-guided assistant, please choose one of the options below to proceed:"',
          'Set Next Step: Redirect to Dialog -> Main Menu.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Confused',
      },
      {
        stepNumber: 2,
        title: 'Implement 3-Strike Rule Counter',
        instructions: [
          'In the Confused dialog, add a Rule Action: Set Variable {!vFallbackCount} = {!vFallbackCount} + 1.',
          'Add a conditional rule: If {!vFallbackCount} >= 3 -> Message: "It looks like we are having trouble connecting. Let me connect you with a live agent."',
          'Next Step on condition: Redirect to "Transfer to Agent".',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Confused -> Rules',
      },
      {
        stepNumber: 3,
        title: 'Configure Lookup Failure Reprompt Limits',
        instructions: [
          'In "Check Order Status", if order is not found, increment {!vLookupAttempts}.',
          'If {!vLookupAttempts} >= 2, offer: "We couldn\'t locate that order. Would you like to speak with an agent, or double-check your order number?"',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Check Order Status',
      },
    ],
    expectedResult:
      'Typing random text triggers the Confused dialog and presents menu choices. Repeating unrecognized inputs 3 times gracefully offers transfer to a human agent.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'Type unrecognized input (e.g., "what is the meaning of life?").',
        'Verify bot apologizes, reminds user it is menu-guided, and renders main menu.',
        'Repeat unrecognized input 3 times and confirm escalation trigger.',
      ],
      commonErrors: [
        {
          error: 'Infinite loop of "I didn\'t understand" without escape hatch.',
          solution:
            'Always increment a counter and provide an explicit "Transfer to Agent" escape path.',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: When you send unrecognized inputs, does the bot provide the fallback message and prevent infinite stuck loops?',
  },
  {
    id: 6,
    title: 'Milestone 6: Live Agent Transfer & Unavailable Routing',
    badge: 'Escalation & Omni-Channel',
    objective:
      'Configure the "Transfer to Agent" dialog with Omni-Channel queue routing, and build the "No Agent Available" contingency dialog with Case creation.',
    dialogsInvolved: ['Transfer to Agent', 'No Agent Available', 'Log Offline Case'],
    variablesUsed: ['vCaseNumber (Text)', 'vAgentAvailability (Text)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Configure "Transfer to Agent" System Dialog',
        instructions: [
          'Open the "Transfer to Agent" system dialog.',
          'Add a Message Element: "Please wait a moment while I transfer you to the next available support specialist..."',
          'Set Next Step: "Transfer to an agent" -> Select Queue: "Bot Chat Queue" (configured in Milestone 1).',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Transfer to Agent',
      },
      {
        stepNumber: 2,
        title: 'Configure "No Agent Available" Fallback Dialog',
        instructions: [
          'In Bot Builder, create dialog "No Agent Available".',
          'In "Transfer to Agent", select the "No Agent Available Dialog" dropdown and assign "No Agent Available".',
          'Add Message Element: "All our human agents are currently assisting other customers or offline."',
          'Add Menu choices: "Log a Support Case" or "Return to Main Menu".',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Transfer to Agent -> No Agent Available',
      },
      {
        stepNumber: 3,
        title: 'Build "Log Offline Case" Self-Service Dialog',
        instructions: [
          'Create dialog "Log Offline Case".',
          'Ask for Customer Name and Subject/Brief description of the inquiry.',
          'Call Flow / Action to create a Case record in Salesforce.',
          'Output confirmation: "Thank you. Support Case #{!vCaseNumber} has been logged. Our team will email you within 24 business hours."',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> Log Offline Case',
      },
    ],
    expectedResult:
      'When agents are online, the chat transfers to Omni-Channel. When agents are offline or queue is full, the bot informs the customer and offers to log an offline Case.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'Test with Agent Online: Transfer queues chat in Omni-Channel.',
        'Test with Agent Offline: Bot triggers "No Agent Available" dialog and offers Case creation.',
        'Verify Case number generated follows format (e.g. CAS-49102).',
      ],
      commonErrors: [
        {
          error: 'Transfer fails with generic error "Transfer dialog not configured".',
          solution:
            'Ensure the target Queue exists, has "Live Chat Transcript" assigned, and is selected in the Transfer element.',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: Have you tested both transfer scenarios: agent available (handoff) and agent offline (case logging)?',
  },
  {
    id: 7,
    title: 'Milestone 7: End Chat Dialog, CSAT & Session Completion',
    badge: 'Polite Closure',
    objective:
      'Configure graceful conversation termination, collect 1-5 star customer satisfaction rating, and close the session cleanly.',
    dialogsInvolved: ['End Chat'],
    variablesUsed: ['vCSATRating (Number)'],
    steps: [
      {
        stepNumber: 1,
        title: 'Configure "End Chat" Dialog',
        instructions: [
          'Select the built-in system dialog "End Chat".',
          'Add a Message Element: "Thank you for chatting with Support Buddy today! We hope your questions were resolved."',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> End Chat',
      },
      {
        stepNumber: 2,
        title: 'Add Quick CSAT Rating Question',
        instructions: [
          'Add a Question element: "How would you rate your support experience today?"',
          'Options: "⭐⭐⭐⭐⭐ Excellent", "⭐⭐⭐⭐ Good", "⭐⭐⭐ Fair", "⭐⭐ Needs Improvement".',
          'Save response in variable: vCSATRating.',
          'Add Closing Message: "Thank you for your feedback! Have a wonderful day."',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> End Chat',
      },
      {
        stepNumber: 3,
        title: 'Set Next Step to "End Chat"',
        instructions: [
          'Set Next Step at the bottom of the dialog to "End Chat".',
          'This initiates the Embedded Service close event and saves the Live Chat Transcript.',
        ],
        salesforcePath: 'Bot Builder -> Dialogs -> End Chat -> Next Step',
      },
    ],
    expectedResult:
      'Selecting "End Chat" presents the CSAT survey, thanks the customer, and cleanly disables further input.',
    verificationAndTroubleshooting: {
      howToVerify: [
        'Select "End Chat" from the Main Menu.',
        'Select a CSAT rating.',
        'Confirm conversation ends gracefully and user input is closed.',
      ],
      commonErrors: [
        {
          error: 'Chat remains open and accepts input after goodbye.',
          solution:
            'Ensure the final Next Step is set to the system "End Chat" action, not "Wait for customer input".',
        },
      ],
    },
    checkpointQuestion:
      'Checkpoint: Does the End Chat flow present the CSAT survey and complete the session cleanly?',
  },
];
