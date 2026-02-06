import React from 'react';
import { Loader2, ShoppingBag, MapPin, Phone, Mail, FileText, Calendar } from 'lucide-react';
import { Purchase } from '../types';

interface PurchaseHistoryProps {
  purchases: Purchase[];
  loading: boolean;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatPrice(cents: number): string {
  return '$' + (cents / 100).toFixed(0);
}

const categoryColors: Record<string, string> = {
  Plumbing: 'bg-blue-100 text-blue-700',
  Electrical: 'bg-yellow-100 text-yellow-700',
  Roofing: 'bg-orange-100 text-orange-700',
  Building: 'bg-purple-100 text-purple-700',
};

export default function PurchaseHistory({ purchases, loading }: PurchaseHistoryProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-orange" />
      </div>
    );
  }

  if (!purchases.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <ShoppingBag className="w-12 h-12 mb-3" />
        <p className="text-lg font-medium">No purchases yet</p>
        <p className="text-sm">Browse available leads to get started.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-brand-dark">My Purchases</h2>
        <span className="text-sm text-gray-500">{purchases.length} lead{purchases.length !== 1 ? 's' : ''} purchased</span>
      </div>

      <div className="space-y-3">
        {purchases.map(purchase => {
          const lead = purchase.lead;
          if (!lead) return null;

          return (
            <div key={purchase.id} className="bg-white rounded-xl border border-green-200 p-4 sm:p-5">
              {/* Header */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[lead.category] || 'bg-gray-100 text-gray-700'}`}>
                  {lead.category}
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700">
                  Purchased
                </span>
                <span className="text-xs text-gray-400 ml-auto flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(purchase.purchased_at)}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm font-medium text-brand-dark mb-3">
                {lead.description}
              </p>

              {/* Full contact details - revealed */}
              <div className="bg-green-50 rounded-lg p-3 space-y-2">
                <p className="text-sm font-semibold text-green-800">{lead.customer_name}</p>

                <div className="flex items-center gap-1.5 text-sm text-green-700">
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                  <a href={`tel:${lead.customer_phone}`} className="hover:underline">
                    {lead.customer_phone}
                  </a>
                </div>

                <div className="flex items-center gap-1.5 text-sm text-green-700">
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                  <a href={`mailto:${lead.customer_email}`} className="hover:underline">
                    {lead.customer_email}
                  </a>
                </div>

                <div className="flex items-center gap-1.5 text-sm text-green-700">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{lead.full_address}</span>
                </div>

                {lead.job_notes && (
                  <div className="flex items-start gap-1.5 text-sm text-green-700 pt-1 border-t border-green-200">
                    <FileText className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>{lead.job_notes}</span>
                  </div>
                )}
              </div>

              {/* Price */}
              <div className="mt-3 text-right">
                <span className="text-sm text-gray-500">Paid: </span>
                <span className="text-sm font-semibold text-brand-dark">{formatPrice(purchase.amount_cents)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
