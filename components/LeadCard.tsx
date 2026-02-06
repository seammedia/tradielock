import React from 'react';
import { MapPin, Phone, Mail, Clock, Tag, ShoppingCart, CheckCircle } from 'lucide-react';
import { Lead } from '../types';

function maskPhone(phone: string): string {
  if (phone.length < 4) return '****';
  return phone.slice(0, 2) + '** *** ' + phone.slice(-3).replace(/./g, '*');
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***@***';
  return local[0] + '***@' + domain;
}

function formatPrice(cents: number): string {
  return '$' + (cents / 100).toFixed(0);
}

const urgencyColors: Record<string, string> = {
  Urgent: 'bg-red-100 text-red-700',
  Standard: 'bg-blue-100 text-blue-700',
  Flexible: 'bg-green-100 text-green-700',
};

const categoryColors: Record<string, string> = {
  Plumbing: 'bg-blue-100 text-blue-700',
  Electrical: 'bg-yellow-100 text-yellow-700',
  Roofing: 'bg-orange-100 text-orange-700',
  Building: 'bg-purple-100 text-purple-700',
};

interface LeadCardProps {
  lead: Lead;
  onBuy: (lead: Lead) => void;
}

export default function LeadCard({ lead, onBuy }: LeadCardProps) {
  const isSold = lead.is_sold;

  return (
    <div
      className={`bg-white rounded-xl border p-4 sm:p-5 transition-all ${
        isSold
          ? 'border-gray-200 opacity-60'
          : 'border-gray-200 hover:border-brand-orange/30 hover:shadow-md'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
        {/* Left: Lead info */}
        <div className="flex-1 min-w-0">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[lead.category] || 'bg-gray-100 text-gray-700'}`}>
              {lead.category}
            </span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${urgencyColors[lead.urgency] || 'bg-gray-100 text-gray-700'}`}>
              {lead.urgency}
            </span>
            {isSold && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-200 text-gray-500 uppercase">
                Sold
              </span>
            )}
          </div>

          {/* Description */}
          <p className={`text-sm font-medium mb-2 ${isSold ? 'text-gray-400' : 'text-brand-dark'}`}>
            {lead.description}
          </p>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-1.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{lead.suburb}, {lead.state}</span>
          </div>

          {/* Masked contact info */}
          {!isSold && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-400">
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="font-mono text-xs">{maskPhone(lead.customer_phone)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="font-mono text-xs">{maskEmail(lead.customer_email)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Price + Buy button */}
        <div className="flex sm:flex-col items-center gap-3 sm:gap-2 sm:text-right flex-shrink-0">
          {isSold ? (
            <div className="flex items-center gap-1.5 text-gray-400">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Sold</span>
            </div>
          ) : (
            <>
              <span className="text-lg font-bold text-brand-dark">
                {formatPrice(lead.price_cents)}
              </span>
              <button
                onClick={() => onBuy(lead)}
                className="bg-brand-orange hover:bg-brand-accent text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                Buy Lead
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
