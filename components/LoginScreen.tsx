import React, { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (pin: string) => Promise<void>;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;

    setError('');
    setLoading(true);
    try {
      await onLogin(pin.trim());
    } catch (err: any) {
      setError(err.message || 'Invalid PIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-light flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-brand-orange" />
          </div>
          <h1 className="text-2xl font-bold text-brand-dark">Tradielock</h1>
          <p className="text-sm text-gray-500 mt-1">Enter your PIN to access leads</p>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN"
            className={`w-full text-center text-2xl tracking-widest px-4 py-3 border-2 rounded-xl outline-none transition-colors ${
              error
                ? 'border-red-400 animate-pulse'
                : 'border-gray-200 focus:border-brand-orange'
            }`}
            autoFocus
          />

          {error && (
            <p className="text-red-500 text-sm text-center mt-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="w-full mt-4 bg-brand-orange hover:bg-brand-accent text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Logging in...
              </>
            ) : (
              'Enter'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
