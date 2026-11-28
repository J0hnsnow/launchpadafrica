import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Coins, Wallet, AlertCircle } from 'lucide-react';
import { EmptyState, GlowCard, GradientButton, PageHeader } from '@/components/ui-brand';
import { useAuthStore } from '@/store/auth-store';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const API_BASE = '';

export default function InvestorFund() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project');
  const projectType = searchParams.get('type') || 'startup';
  const { user, isAuthenticated } = useAuthStore();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('ETH');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user?.id) {
      setMessage({ type: 'error', text: 'Please log in to fund projects.' });
      return;
    }
    const num = parseFloat(amount);
    if (!amount || isNaN(num) || num <= 0) {
      setMessage({ type: 'error', text: 'Enter a valid amount.' });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/investor/invest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          investor_id: parseInt(user.id, 10),
          entity_type: projectType,
          entity_id: String(projectId || ''),
          amount: num,
          currency,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage({ type: 'error', text: data.error || 'Failed to record investment.' });
        return;
      }
      setMessage({ type: 'success', text: 'Investment recorded. Funds go to the project wallet.' });
      setAmount('');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="brand-page max-w-2xl">
        <GlowCard>
          <EmptyState icon={Wallet} title="Connect to fund" description="Log in and complete KYC to invest or donate." />
        </GlowCard>
      </div>
    );
  }

  return (
    <div className="brand-page brand-stack max-w-3xl">
      <PageHeader
        title="Fund / Donate"
        description="Invest or donate to projects. Funds go to the project wallet (crypto / Web3)."
      />

      <GlowCard>
        <form onSubmit={handleDonate} className="space-y-5">
          {projectId && (
            <p className="brand-inset brand-label">
              Project: {projectType} #{projectId}
            </p>
          )}
          <div className="brand-pairs">
            <div>
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="brand-choice mt-2 min-h-11 w-full"
              >
                <option value="ETH">ETH</option>
                <option value="USDC">USDC</option>
                <option value="USDT">USDT</option>
                <option value="MATIC">MATIC</option>
              </select>
            </div>
          </div>
          {message && (
            <div
              role="status"
              className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                message.type === 'success' ? 'bg-success/15 text-success' : 'brand-error'
              }`}
            >
              {message.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0" />}
              {message.text}
            </div>
          )}
          <GradientButton type="submit" className="w-full gap-2 sm:w-auto" disabled={loading}>
            <Coins className="w-4 h-4" />
            {loading ? 'Processing…' : 'Fund project'}
          </GradientButton>
        </form>
      </GlowCard>
    </div>
  );
}
