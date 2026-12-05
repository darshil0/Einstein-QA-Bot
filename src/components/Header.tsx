import React, { useState } from 'react';
import { TabType } from '../types';
import { Play, Menu, X } from 'lucide-react';

interface HeaderProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onLaunchSimulator: () => void;
}

const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: 'discovery', label: 'Discovery' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'simulator', label: 'Bot Simulator' },
  { id: 'qa-suite', label: 'QA Test Matrix' },
  { id: 'knowledge', label: 'Knowledge Base' },
  { id: 'references', label: 'Trailhead Sources' },
];

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange, onLaunchSimulator }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: TabType) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand wordmark */}
        <button
          onClick={() => handleNavClick('discovery')}
          className="text-left group cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none rounded-md px-1"
        >
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
            Support Buddy Einstein Mentor
          </span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              aria-current={activeTab === item.id ? 'page' : undefined}
              className={`transition-colors cursor-pointer py-1 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none rounded-sm ${
                activeTab === item.id
                  ? 'text-blue-600 border-b-2 border-blue-600 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary Action & Mobile Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onLaunchSimulator();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 min-h-[36px] text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-sm focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="whitespace-nowrap">Test Support Buddy</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-sm"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              aria-current={activeTab === item.id ? 'page' : undefined}
              className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
