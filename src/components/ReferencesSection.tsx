import React from 'react';
import { BookOpen, ExternalLink, Cpu, CheckCircle2, AlertTriangle } from 'lucide-react';

export const ReferencesSection: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div className="mb-8 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-medium text-blue-600 mb-1">
          <span>Trailhead Reference &amp; Official Architecture</span>
          <span aria-hidden="true">·</span>
          <span>Verified Sources</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-2">
          Einstein Bots Reference Guide &amp; Product Boundaries
        </h1>
        <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
          Grounded directly in the Salesforce Trailhead module <em>Service Bots Basics (Learn About Einstein Bots)</em> and official Salesforce documentation.
        </p>

        {/* Trailhead primary citation card */}
        <div className="mt-4 p-4 bg-blue-50/60 border border-blue-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <BookOpen className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-blue-950">Primary Reference Module:</div>
              <div className="text-xs text-blue-900 font-mono mt-0.5 break-all">
                https://trailhead.salesforce.com/content/learn/modules/service_bots_basics/learn-about-einstein-bots
              </div>
            </div>
          </div>
          <a
            href="https://trailhead.salesforce.com/content/learn/modules/service_bots_basics/learn-about-einstein-bots"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-white border border-blue-300 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <span>Open Trailhead</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Scope Boundary: Einstein Bots vs Agentforce */}
      <div className="mb-8 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <Cpu className="w-4 h-4 text-purple-600" />
          <span>Strict Scope Boundary: Einstein Bots vs Agentforce</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          As instructed: <em>"Do not switch to Agentforce unless I explicitly choose it."</em> Here is why this architectural boundary matters for your build:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="font-bold text-slate-900 mb-1 text-sm flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Menu-Driven Einstein Bots (Selected)</span>
            </div>
            <ul className="space-y-1.5 text-slate-600 mt-2 list-disc pl-4">
              <li>Deterministic, rule-based execution trees with explicit dialog routing.</li>
              <li>Predictable compliance and security: no generative hallucinations.</li>
              <li>Native Salesforce Objects: System Dialogs, Entities, Custom Variables, Flow Actions.</li>
              <li>Standard Omni-Channel Queue routing and Live Agent handoff.</li>
              <li>Fully supported in Service Cloud Enterprise, Unlimited, and Developer Orgs.</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg opacity-85">
            <div className="font-bold text-slate-700 mb-1 text-sm flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-slate-400" />
              <span>Agentforce (Autonomous Generative Agents)</span>
            </div>
            <ul className="space-y-1.5 text-slate-500 mt-2 list-disc pl-4">
              <li>Uses generative Large Language Models (LLMs) with Atlas Reasoning Engine.</li>
              <li>Dynamic topic planning and autonomous action execution.</li>
              <li>Requires separate licensing (Agentforce Service Agent add-ons) and Foundation models.</li>
              <li>Non-deterministic response generation requiring distinct prompt engineering and topic guardrails.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Key Concepts Reference Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            1. Dialogs &amp; Navigation Loops
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            In Einstein Bots, dialogs are conversation turns. System dialogs (Welcome, Main Menu, Confused, Transfer to Agent, End Chat) cannot be deleted. Every informational or lookup dialog must specify a clear Next Step (e.g. &quot;Show a menu&quot; or &quot;Redirect to Dialog &rarr; Main Menu&quot;) to prevent conversation dead-ends.
          </p>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-50 p-2 rounded border border-slate-200">
            Citation: Trailhead — Dialogs: The Building Blocks of Einstein Bots
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            2. Entities &amp; Variables
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            Entities specify the data type or regular expression pattern to extract from user input (e.g. OrderNumberEntity regex: <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">^(SO-)?[0-9]{'{4}'}$</code>). Variables store the extracted value in session memory ({'{!vOrderNumber}'}) and feed Flow or Apex action parameters.
          </p>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-50 p-2 rounded border border-slate-200">
            Citation: Salesforce Help — Use Entities and Variables to Extract Data
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            3. Authorization &amp; Data Privacy Safety
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            To prevent unauthorized disclosure of customer PII (Personally Identifiable Information), order tracking and recipient details must never be exposed solely with an order number. Support Buddy requires a two-step verification check: Order Number + Associated Customer Email address.
          </p>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-50 p-2 rounded border border-slate-200">
            Citation: Salesforce Security Best Practices for Self-Service Bots
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            4. Omni-Channel Routing &amp; Fallbacks
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            When escalating to human specialists, Einstein Bots transfer sessions to an Omni-Channel Queue. If no agents are online (Presence Status "Available - Chat"), the bot must execute a "No Agent Available" contingency dialog rather than stranding the visitor.
          </p>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-50 p-2 rounded border border-slate-200">
            Citation: Trailhead — Route Work with Omni-Channel
          </div>
        </div>
      </div>
    </div>
  );
};
