import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { EmptyState, GlowCard, GradientButton, PageHeader, SectionTitle, StatTile } from '@/components/ui-brand';
import {
  Shield, Trophy, Users, MapPin, Calendar,
  Wallet, Globe, CheckCircle2, Edit, Camera,
  Briefcase, Sparkles, Lock, Link2Off
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/auth-store';
import { format } from 'date-fns';
import { connectMetaMask, isMetaMaskAvailable } from '@/lib/metamask';

export default function Profile() {
  const { user, isAuthenticated, setUser, setActiveProfile, activeProfile } = useAuthStore();
  const [walletLoading, setWalletLoading] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [kycLoading, setKycLoading] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);
  const kycComplete = user?.verificationLevel === 'level2';
  const hasMetaMask = isMetaMaskAvailable();
  const [kycForm, setKycForm] = useState({
    fullName: '',
    idType: 'national_id',
    idNumber: '',
    address: '',
  });

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const winRate = user.hackathonsAttended.length > 0
    ? Math.round((user.hackathonsWon.length / user.hackathonsAttended.length) * 100)
    : 0;

  return (
    <div className="brand-page brand-stack">
      <GlowCard as="section" className="space-y-5">
        <div className="flex flex-wrap items-start gap-5">
          <div className="group relative">
            <div className="brand-artwork h-20 w-20 rounded-2xl border text-4xl font-semibold">
              {user.name.charAt(0)}
            </div>
            <button aria-label="Change profile photo" className="absolute inset-0 grid place-items-center rounded-2xl bg-background/90 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100">
              <Camera className="brand-highlight h-6 w-6" />
            </button>
          </div>
          <div className="min-w-0 flex-auto basis-64">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {user.verificationLevel !== 'unverified' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-1 text-xs font-medium text-success">
                  <Shield className="h-3.5 w-3.5" />
                  {user.verificationLevel === 'level2' ? 'Verified L2' : 'Verified L1'}
                </span>
              )}
              <span className="brand-label">{user.role}</span>
            </div>
            <PageHeader title={user.name} description={user.bio || 'No bio added yet'} />
            <div className="brand-muted mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{user.country}</span>
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />Joined {format(new Date(user.createdAt), 'MMM yyyy')}</span>
            </div>
          </div>
        </div>
        <div className="brand-toolbar border-t pt-4">
          <Button variant="outline" className="gap-2"><Edit className="h-4 w-4" />Edit Profile</Button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveProfile('builder')}
              aria-pressed={activeProfile === 'builder'}
              className="brand-choice inline-flex items-center gap-1.5"
            >
              <Briefcase className="h-4 w-4" /> Builder
            </button>
            <button
              type="button"
              onClick={() => kycComplete && setActiveProfile('investor')}
              disabled={!kycComplete}
              aria-pressed={activeProfile === 'investor'}
              className="brand-choice inline-flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60"
              title={!kycComplete ? 'Complete KYC to unlock Investor menu' : undefined}
            >
              {!kycComplete && <Lock className="h-4 w-4" />}
              <Sparkles className="h-4 w-4" /> Investor
            </button>
          </div>
        </div>
      </GlowCard>

      <div className="brand-stats">
        <StatTile icon={Trophy} value={user.hackathonsWon.length} label="Hackathons Won" />
        <StatTile icon={Users} value={user.hackathonsAttended.length} label="Participated" />
        <StatTile icon={CheckCircle2} value={`${winRate}%`} label="Win Rate" highlight />
        <StatTile icon={Globe} value={user.collaborations.length} label="Collaborations" />
      </div>

      <div className="grid items-start gap-[var(--brand-inset)] min-[1100px]:grid-cols-2">
        <div className="brand-stack min-w-0">
          <GlowCard as="section">
            <SectionTitle className="mb-5">
              <Users className="w-5 h-5 text-primary" />
              Collaborations
            </SectionTitle>

            {user.collaborations.length > 0 ? (
              <div className="space-y-4">
                {user.collaborations.map((collab, index) => (
                  <div
                    key={index}
                    className="brand-inset"
                  >
                    <div className="brand-toolbar mb-3">
                      <div>
                        <h3 className="font-medium">{collab.projectName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {collab.teamMembers.length} team members
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        collab.result === 'win'
                          ? 'bg-success/15 text-success'
                          : collab.result === 'loss'
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-primary/15 text-primary'
                      }`}>
                        {collab.result === 'win' ? 'Winner' : collab.result === 'loss' ? 'Participated' : 'Ongoing'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {collab.teamMembers.slice(0, 4).map((member, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium"
                          >
                            {member.name.charAt(0)}
                          </div>
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {collab.teamMembers.map(m => m.name.split(' ')[0]).join(', ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={Users} title="No collaborations yet" />
            )}
          </GlowCard>

          <GlowCard as="section">
            <SectionTitle className="mb-5">Growth Timeline</SectionTitle>
            <div className="brand-inset grid min-h-32 place-items-center text-center">
              <p className="text-muted-foreground">Growth visualization coming soon</p>
            </div>
          </GlowCard>
        </div>

        <div className="brand-stack min-w-0">
          <GlowCard as="section">
            <SectionTitle className="mb-4">
              <Globe className="w-5 h-5 text-primary" />
              Web3 Identity
            </SectionTitle>

            <div className="space-y-4">
              <div>
                <div className="brand-label mb-1">Launch Pad UID</div>
                <div className="brand-inset break-all font-mono text-sm">
                  {user.uid}
                </div>
              </div>

              <div>
                <div className="brand-label mb-1">Wallet</div>
                {user.walletAddress ? (
                  <div className="space-y-2">
                    <div className="brand-inset break-all font-mono text-sm">
                      {user.walletAddress}
                    </div>
                    <p className="text-xs text-muted-foreground">Connected via MetaMask</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-muted-foreground hover:text-destructive hover:border-destructive"
                      disabled={walletLoading}
                      onClick={async () => {
                        if (!user?.id) return;
                        setWalletLoading(true);
                        setWalletError(null);
                        try {
                          const res = await fetch(`/api/users/${user.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ wallet_address: null }),
                          });
                          if (res.ok) setUser({ ...user, walletAddress: undefined });
                          else {
                            const err = await res.json().catch(() => ({}));
                            setWalletError(err.message || err.error || 'Failed to disconnect.');
                          }
                        } finally {
                          setWalletLoading(false);
                        }
                      }}
                    >
                      <Link2Off className="w-4 h-4" />
                      {walletLoading ? 'Disconnecting…' : 'Disconnect wallet'}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {!hasMetaMask && (
                      <p className="brand-muted text-sm">
                        Install MetaMask to connect a real wallet.
                      </p>
                    )}
                    {walletError && (
                      <p className="text-xs text-destructive">{walletError}</p>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full gap-2"
                      disabled={walletLoading || !hasMetaMask}
                      onClick={async () => {
                        if (!user?.id) return;
                        setWalletError(null);
                        setWalletLoading(true);
                        try {
                          const { address, error } = await connectMetaMask();
                          if (error) {
                            setWalletError(error);
                            return;
                          }
                          if (!address) return;
                          const res = await fetch(`/api/users/${user.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ wallet_address: address }),
                          });
                          if (res.ok) {
                            const data = await res.json();
                            setUser({
                              ...user,
                              walletAddress: data.wallet_address ?? undefined,
                              verificationLevel: (data.verification_level === 'level1' || data.verification_level === 'level2')
                                ? data.verification_level
                                : user.verificationLevel,
                            });
                          } else {
                            const err = await res.json().catch(() => ({}));
                            setWalletError(err.message || err.error || 'Failed to save wallet to profile.');
                          }
                        } finally {
                          setWalletLoading(false);
                        }
                      }}
                    >
                      <Wallet className="w-4 h-4" />
                      {walletLoading ? 'Connecting…' : hasMetaMask ? 'Connect with MetaMask' : 'MetaMask required'}
                    </Button>
                  </div>
                )}
              </div>

              <div>
                <div className="brand-label mb-1">Soulbound NFT</div>
                {user.soulboundNFT ? (
                  <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 text-center">
                    <div className="text-sm font-medium text-primary">NFT Active</div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-border text-center">
                    <div className="text-sm text-muted-foreground">Not claimed yet</div>
                  </div>
                )}
              </div>
            </div>
          </GlowCard>

          <GlowCard as="section">
            <SectionTitle className="mb-2">
              <Shield className="w-5 h-5 text-primary" />
              KYC
            </SectionTitle>
            <p className="text-xs text-muted-foreground mb-4">
              Complete KYC to unlock the Investor menu. Your wallet address is saved for transactions.
            </p>

            <div className="space-y-3 mb-4">
              <VerificationStep label="Email Verified" completed={true} />
              <VerificationStep
                label="Identity Verified"
                description="ID & Selfie"
                completed={user.verificationLevel !== 'unverified'}
              />
              <VerificationStep
                label="Address Verified"
                description="Proof of residence"
                completed={user.verificationLevel === 'level2'}
              />
            </div>

            {user.verificationLevel !== 'level2' ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!user?.id) return;
                  setKycError(null);
                  setKycLoading(true);
                  try {
                    const res = await fetch(`/api/users/${user.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ verification_level: 'level2' }),
                    });
                    if (res.ok) {
                      setUser({ ...user, verificationLevel: 'level2' });
                    } else {
                      setKycError('Failed to complete KYC. Please try again.');
                    }
                  } finally {
                    setKycLoading(false);
                  }
                }}
                className="space-y-4 border-t border-border pt-4"
              >
                <div>
                  <Label htmlFor="kyc-fullName">Full name</Label>
                  <Input
                    id="kyc-fullName"
                    placeholder="As on ID"
                    value={kycForm.fullName}
                    onChange={(e) => setKycForm((f) => ({ ...f, fullName: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="kyc-idType">ID type</Label>
                  <select
                    id="kyc-idType"
                    value={kycForm.idType}
                    onChange={(e) => setKycForm((f) => ({ ...f, idType: e.target.value }))}
                    className="brand-choice mt-1 min-h-11 w-full"
                  >
                    <option value="national_id">National ID</option>
                    <option value="passport">Passport</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="kyc-idNumber">ID number</Label>
                  <Input
                    id="kyc-idNumber"
                    placeholder="ID or passport number"
                    value={kycForm.idNumber}
                    onChange={(e) => setKycForm((f) => ({ ...f, idNumber: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="kyc-address">Address (proof of residence)</Label>
                  <Input
                    id="kyc-address"
                    placeholder="Street, city, country"
                    value={kycForm.address}
                    onChange={(e) => setKycForm((f) => ({ ...f, address: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                {kycError && (
                  <p className="text-xs text-destructive">{kycError}</p>
                )}
                <GradientButton type="submit" className="w-full gap-2" size="sm" disabled={kycLoading}>
                  <Lock className="w-4 h-4" />
                  {kycLoading ? 'Completing…' : 'Complete KYC (test)'}
                </GradientButton>
              </form>
            ) : (
              <p className="text-sm text-success border-t border-border pt-4">KYC complete. Investor menu is unlocked.</p>
            )}
          </GlowCard>
        </div>
      </div>
    </div>
  );
}

interface VerificationStepProps {
  label: string;
  description?: string;
  completed: boolean;
}

function VerificationStep({ label, description, completed }: VerificationStepProps) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
        completed ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'
      }`}>
        {completed ? (
          <CheckCircle2 className="w-4 h-4" />
        ) : (
          <div className="w-2 h-2 rounded-full bg-current" />
        )}
      </div>
      <div>
        <div className="text-sm font-medium">{label}</div>
        {description && (
          <div className="text-xs text-muted-foreground">{description}</div>
        )}
      </div>
    </div>
  );
}
