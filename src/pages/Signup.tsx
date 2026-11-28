import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Rocket, Loader2, User, Building, Upload, TrendingUp } from 'lucide-react';
import { GradientButton, GlowCard, PageHeader } from '@/components/ui-brand';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/hooks/use-toast';
import type { UserRole } from '@/lib/types';

export default function Signup() {
  const [searchParams] = useSearchParams();
  const roleFromUrl = searchParams.get('role') as UserRole | null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(roleFromUrl === 'investor' ? 'investor' : 'builder');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (roleFromUrl === 'investor' || roleFromUrl === 'builder') {
      setRole(roleFromUrl);
    }
  }, [roleFromUrl]);

  const navigate = useNavigate();
  const { signup, isLoading, error, clearError } = useAuthStore();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const success = await signup(email, password, name, role);

    if (success) {
      toast({
        title: 'Welcome to Launch Pad!',
        description:
          role === 'builder'
            ? "Your account is ready. You can now upload your startup to the Launch Pad."
            : "Your account is ready. Explore projects and back builders.",
      });
      if (role === 'builder') {
        navigate('/submit');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="brand-page brand-backdrop brand-auth">
      <GlowCard className="brand-auth-layout">
        <div className="brand-auth-intro">
          <span className="brand-icon" aria-hidden="true"><Rocket size={23} /></span>
          <PageHeader
            title="Join Launch Pad"
            description="Choose how you want to join, then create your account."
          />
        </div>
        <div className="brand-auth-body">
          {/* Role toggle: Builder vs Investor */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              type="button"
              onClick={() => setRole('builder')}
              aria-pressed={role === 'builder'}
              className="brand-choice"
            >
              <User
                className="w-5 h-5 mb-2"
              />
              <div className="font-medium">Builder</div>
              <div className="text-xs text-muted-foreground">Upload startups</div>
            </button>
            <button
              type="button"
              onClick={() => setRole('investor')}
              aria-pressed={role === 'investor'}
              className="brand-choice"
            >
              <Building
                className="w-5 h-5 mb-2"
              />
              <div className="font-medium">Investor</div>
              <div className="text-xs text-muted-foreground">Fund projects</div>
            </button>
          </div>

          {/* Separate form sections by role */}
          {role === 'builder' ? (
            <div className="brand-inset mb-5">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Upload className="w-4 h-4 text-primary" />
                As a builder you can submit your startup to the Launch Pad list after signing up.
              </p>
            </div>
          ) : (
            <div className="brand-inset mb-5">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                As an investor you can discover and back projects on the Launch Pad.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="brand-error">
                {error}
              </div>
            )}

            <GradientButton
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : role === 'builder' ? (
                'Create Builder Account'
              ) : (
                'Create Investor Account'
              )}
            </GradientButton>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="brand-link">
              Sign in
            </Link>
          </div>
        </div>
      </GlowCard>
    </div>
  );
}
