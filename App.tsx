import React, { useState, useEffect, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from './services/supabaseClient';
import { Tradie, Lead, Purchase } from './types';
import LoginScreen from './components/LoginScreen';
import Header, { Tab } from './components/Header';
import LeadList from './components/LeadList';
import PurchaseHistory from './components/PurchaseHistory';

const SESSION_KEY = 'tradielock_session';
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

interface StoredSession {
  pin: string;
  tradieId: string;
  expiry: number;
}

function saveSession(pin: string, tradieId: string) {
  const session: StoredSession = {
    pin,
    tradieId,
    expiry: Date.now() + SESSION_DURATION_MS,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session: StoredSession = JSON.parse(raw);
    if (Date.now() > session.expiry) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export default function App() {
  const [isRestoring, setIsRestoring] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTradie, setCurrentTradie] = useState<Tradie | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('browse');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [purchasesLoading, setPurchasesLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch leads
  const fetchLeads = useCallback(async () => {
    setLeadsLoading(true);
    const { data, error } = await supabase
      .from('tradielock_leads')
      .select('*')
      .order('is_sold', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setLeads(data);
    }
    setLeadsLoading(false);
  }, []);

  // Fetch purchases for current tradie
  const fetchPurchases = useCallback(async (tradieId: string) => {
    setPurchasesLoading(true);
    const { data, error } = await supabase
      .from('tradielock_purchases')
      .select('*, lead:tradielock_leads(*)')
      .eq('tradie_id', tradieId)
      .order('purchased_at', { ascending: false });

    if (!error && data) {
      setPurchases(data.map(p => ({ ...p, lead: p.lead })));
    }
    setPurchasesLoading(false);
  }, []);

  // Login handler
  const handleLogin = async (pin: string) => {
    const { data, error } = await supabase
      .from('tradielock_tradies')
      .select('*')
      .eq('pin', pin)
      .single();

    if (error || !data) {
      throw new Error('Invalid PIN. Please try again.');
    }

    saveSession(pin, data.id);
    setCurrentTradie(data);
    setIsAuthenticated(true);
    fetchLeads();
    fetchPurchases(data.id);
  };

  // Logout handler
  const handleLogout = () => {
    clearSession();
    setIsAuthenticated(false);
    setCurrentTradie(null);
    setLeads([]);
    setPurchases([]);
    setActiveTab('browse');
  };

  // Buy handler (placeholder - will integrate Stripe later)
  const handleBuy = async (lead: Lead) => {
    if (!currentTradie) return;

    const confirmed = window.confirm(
      `Purchase this ${lead.category.toLowerCase()} lead in ${lead.suburb}, ${lead.state} for $${(lead.price_cents / 100).toFixed(0)}?\n\n(Stripe checkout will be integrated here)`
    );

    if (!confirmed) return;

    // For demo: mark as sold directly in database
    const { error: updateError } = await supabase
      .from('tradielock_leads')
      .update({
        is_sold: true,
        sold_to_tradie_id: currentTradie.id,
        sold_at: new Date().toISOString(),
      })
      .eq('id', lead.id)
      .eq('is_sold', false);

    if (updateError) {
      alert('This lead is no longer available.');
      fetchLeads();
      return;
    }

    // Create purchase record
    await supabase.from('tradielock_purchases').insert({
      tradie_id: currentTradie.id,
      lead_id: lead.id,
      amount_cents: lead.price_cents,
      status: 'completed',
    });

    // Refresh data and switch to purchases tab
    setSuccessMessage('Lead purchased successfully! Full details are now available.');
    setActiveTab('purchased');
    fetchLeads();
    fetchPurchases(currentTradie.id);

    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Restore session on mount
  useEffect(() => {
    const restore = async () => {
      const session = loadSession();
      if (!session) {
        setIsRestoring(false);
        return;
      }

      const { data, error } = await supabase
        .from('tradielock_tradies')
        .select('*')
        .eq('id', session.tradieId)
        .single();

      if (!error && data) {
        setCurrentTradie(data);
        setIsAuthenticated(true);
        fetchLeads();
        fetchPurchases(data.id);
      } else {
        clearSession();
      }

      setIsRestoring(false);
    };

    restore();
  }, [fetchLeads, fetchPurchases]);

  // Check URL for success/canceled params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      setSuccessMessage('Lead purchased successfully! Full details are now available.');
      setActiveTab('purchased');
      setTimeout(() => setSuccessMessage(''), 4000);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (params.get('canceled') === 'true') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Loading state while restoring session
  if (isRestoring) {
    return (
      <div className="min-h-screen bg-brand-light flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-orange" />
      </div>
    );
  }

  // Login screen
  if (!isAuthenticated || !currentTradie) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Main dashboard
  return (
    <div className="min-h-screen bg-brand-light">
      <Header
        tradie={currentTradie}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
        purchaseCount={purchases.length}
      />

      {/* Success banner */}
      {successMessage && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-3 text-center">
          <p className="text-sm font-medium text-green-700">{successMessage}</p>
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === 'browse' ? (
          <LeadList leads={leads} loading={leadsLoading} onBuy={handleBuy} />
        ) : (
          <PurchaseHistory purchases={purchases} loading={purchasesLoading} />
        )}
      </main>
    </div>
  );
}
