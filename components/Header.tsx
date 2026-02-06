import React from 'react';
import { LogOut, ShoppingBag, Search } from 'lucide-react';
import { Tradie } from '../types';

export type Tab = 'browse' | 'purchased';

interface HeaderProps {
  tradie: Tradie;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onLogout: () => void;
  purchaseCount: number;
}

export default function Header({ tradie, activeTab, onTabChange, onLogout, purchaseCount }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-orange rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">TL</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-brand-dark leading-tight">Tradielock</h1>
            <p className="text-xs text-gray-500">{tradie.business_name}</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="text-gray-400 hover:text-gray-600 transition-colors p-2"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-4 flex gap-1">
        <button
          onClick={() => onTabChange('browse')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'browse'
              ? 'border-brand-orange text-brand-orange'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Search className="w-4 h-4" />
          Browse Leads
        </button>
        <button
          onClick={() => onTabChange('purchased')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'purchased'
              ? 'border-brand-orange text-brand-orange'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          My Purchases
          {purchaseCount > 0 && (
            <span className="bg-brand-orange text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {purchaseCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
