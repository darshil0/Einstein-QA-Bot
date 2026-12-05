import { DiscoveryQuestion } from '../types';

export const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'edition',
    category: 'Salesforce Edition & License',
    question: '1. What Salesforce Edition and license type are you using for this build?',
    whyItMatters:
      'Standard 30-day Trailhead Playgrounds frequently lack Einstein Bots licenses unless created directly from an Einstein Bots Trailhead module or an Einstein-enabled Developer Edition org. Einstein Bots requires Service Cloud Enterprise, Unlimited, or Performance Edition, or a dedicated Einstein Bots Trial/Dev Org.',
    options: [
      {
        label: 'Dedicated Einstein Bots Developer Org / Special Trailhead Org',
        value: 'einstein_dev_org',
        isReady: true,
      },
      {
        label: 'Production or Sandbox (Enterprise / Unlimited / Performance with Service Cloud)',
        value: 'enterprise_sandbox',
        isReady: true,
      },
      {
        label: 'Standard generic Trailhead Playground (may lack Einstein Bots license)',
        value: 'standard_playground',
        isReady: false,
        blockerNotes:
          'Potential Blocker: Regular Playgrounds often lack the "Einstein Bots" toggle in Setup. If "Einstein Bots" is missing in Setup search, spin up a dedicated Developer Edition org with Einstein Bots enabled from Trailhead.',
      },
      {
        label: 'No Salesforce Org access right now (Testing / Learning / Simulation only)',
        value: 'no_org',
        isReady: false,
        blockerNotes:
          'Prerequisite Missing: We will use our fully functional Support Buddy Interactive Virtual Simulator & Test Matrix to complete the entire design and QA validation exercise.',
      },
    ],
    officialCitation: 'Salesforce Help: "Einstein Bots System Requirements and Org Editions"',
  },
  {
    id: 'permissions',
    category: 'User Permissions & Feature Licenses',
    question: '2. Does your administrator user have "Service Cloud User" checked and the "Manage Einstein Bots" permission?',
    whyItMatters:
      'To enable, configure, and edit bots, your user record must have the Service Cloud User checkbox enabled on the User detail page, plus "Manage Einstein Bots" and "Customize Application" permissions (either via System Administrator profile or Permission Set).',
    options: [
      {
        label: 'Yes, System Administrator with "Service Cloud User" enabled and bot permissions',
        value: 'admin_full',
        isReady: true,
      },
      {
        label: 'Standard System Admin, but not sure about "Service Cloud User" checkbox',
        value: 'admin_unsure_service',
        isReady: false,
        blockerNotes:
          'Action Required: Go to Setup -> Users -> Users -> Edit your user record -> Check "Service Cloud User" -> Save.',
      },
      {
        label: 'Read-only QA profile or non-admin user without Customize Application',
        value: 'qa_restricted',
        isReady: false,
        blockerNotes:
          'Blocker: You cannot create Bot dialogs or modify Omni-Channel settings without "Customize Application" and "Manage Einstein Bots". Request permission from your Salesforce Admin or use simulation mode.',
      },
    ],
    officialCitation: 'Salesforce Help: "Permission Sets and User Permissions for Einstein Bots"',
  },
  {
    id: 'omniChannel',
    category: 'Omni-Channel Routing Infrastructure',
    question: '3. Is Omni-Channel enabled in Setup with a Chat/Messaging Service Channel and a Queue?',
    whyItMatters:
      'Einstein Bots rely on Omni-Channel to transfer conversations to live human agents. Without Omni-Channel, a Service Channel for Chat/Messaging, and a designated Queue with routing configuration, agent handoff dialogs fail to deploy.',
    options: [
      {
        label: 'Yes, Omni-Channel is enabled with a Service Channel and Support Queue configured',
        value: 'omni_configured',
        isReady: true,
      },
      {
        label: 'Omni-Channel is enabled, but no Queues or Routing Configurations are built yet',
        value: 'omni_partial',
        isReady: false,
        blockerNotes:
          'Setup Milestone Required: Milestone 1 will guide you step-by-step through creating the Chat Queue and Routing Configuration.',
      },
      {
        label: 'Omni-Channel is completely disabled or unconfigured',
        value: 'omni_disabled',
        isReady: false,
        blockerNotes:
          'Blocker for live transfer: Must enable Omni-Channel in Setup -> Omni-Channel Settings. If unable, the bot can still run in standalone simulation mode.',
      },
    ],
    officialCitation: 'Trailhead: "Service Cloud Routing: Get Started with Omni-Channel"',
  },
  {
    id: 'deploymentChannel',
    category: 'Deployment Channel & Web Endpoint',
    question: '4. What customer-facing channel will host the bot (Embedded Service Chat or Messaging for In-App & Web)?',
    whyItMatters:
      'An Einstein Bot cannot speak to end users without a connected channel. In classic Service Cloud, this is "Embedded Service Deployments" (Chat). In newer orgs, this is "Messaging for In-App and Web" (MIAW). A site or web page must host the snippet.',
    options: [
      {
        label: 'Embedded Service Deployment (Classic Chat / Web Chat widget)',
        value: 'embedded_chat',
        isReady: true,
      },
      {
        label: 'Messaging for In-App and Web (MIAW channel)',
        value: 'miaw_channel',
        isReady: true,
      },
      {
        label: 'Neither yet — I plan to test initially inside the Bot Builder Preview tab',
        value: 'preview_only',
        isReady: true,
      },
      {
        label: 'Not available / no web host or Experience Cloud site provisioned',
        value: 'no_channel',
        isReady: false,
        blockerNotes:
          'No external deployment available: You can test in Bot Builder Preview or use our built-in Embedded Service simulator.',
      },
    ],
    officialCitation: 'Salesforce Help: "Set Up Embedded Service Chat on Your Website"',
  },
  {
    id: 'agentPresence',
    category: 'Live Agent Presence Status & Routing Verification',
    question: '5. Do you have a Presence Status (e.g. "Available - Chat") and an agent user to test transfers?',
    whyItMatters:
      'Testing bot-to-human escalation requires verifying both branches: (A) when an agent is online in Omni-Channel, the chat transfers smoothly; (B) when all agents are offline/busy, the bot executes graceful fallback (e.g., offers case creation or offline message).',
    options: [
      {
        label: 'Yes, I have an "Available - Chat" presence status and can log in via Omni-Channel utility',
        value: 'agent_ready',
        isReady: true,
      },
      {
        label: 'I only have one admin user and have not set up Presence Statuses or permissions yet',
        value: 'agent_partial',
        isReady: false,
        blockerNotes:
          'We will configure Presence Statuses in Milestone 1 and test both Online and Offline states using our switchable simulation toggles.',
      },
      {
        label: 'No live agents planned — bot should operate exclusively with self-service/case logging',
        value: 'no_agents',
        isReady: true,
      },
    ],
    officialCitation: 'Salesforce Help: "Create Presence Statuses for Omni-Channel"',
  },
];
