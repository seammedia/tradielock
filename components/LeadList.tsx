import React from 'react';
import { Loader2, Inbox } from 'lucide-react';
import { Lead } from '../types';
import LeadCard from './LeadCard';

interface LeadListProps {
  leads: Lead[];
  loading: boolean;
  onBuy: (lead: Lead) => void;
}

export default function LeadList({ leads, loading, onBuy }: LeadListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-orange" />
      </div>
    );
  }

  if (!leads.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Inbox className="w-12 h-12 mb-3" />
        <p className="text-lg font-medium">No leads available</p>
        <p className="text-sm">Check back soon for new leads.</p>
      </div>
    );
  }

  // Sort: sold leads first (greyed out), then available
  const sorted = [...leads].sort((a, b) => {
    if (a.is_sold && !b.is_sold) return -1;
    if (!a.is_sold && b.is_sold) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const soldCount = sorted.filter(l => l.is_sold).length;
  const availableCount = sorted.filter(l => !l.is_sold).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-brand-dark">Available Leads</h2>
        <div className="flex gap-3 text-sm text-gray-500">
          <span>{availableCount} available</span>
          <span>{soldCount} sold</span>
        </div>
      </div>

      <div className="space-y-3">
        {sorted.map(lead => (
          <LeadCard key={lead.id} lead={lead} onBuy={onBuy} />
        ))}
      </div>
    </div>
  );
}
