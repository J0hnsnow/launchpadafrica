import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GlowCard, GradientButton, SectionTitle } from '@/components/ui-brand';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Mail, UserCheck } from 'lucide-react';
import type { HackathonInvitation, HackathonInviteRole } from '../types';

interface InviteParticipantsProps {
  hackathonId: string;
  hackathonName: string;
  invitations: HackathonInvitation[];
  onInvite: (email: string, role: HackathonInviteRole) => void;
  isHost?: boolean;
}

export function InviteParticipants({
  hackathonId,
  hackathonName,
  invitations,
  onInvite,
  isHost = true,
}: InviteParticipantsProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<HackathonInviteRole>('participant');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onInvite(email.trim(), role);
    setEmail('');
  };

  const pending = invitations.filter((i) => i.status === 'pending');
  const accepted = invitations.filter((i) => i.status === 'accepted');

  return (
    <GlowCard as="section">
      <header className="mb-5 space-y-2">
        <SectionTitle>
          <UserPlus className="w-5 h-5 text-primary" />
          Invite participants & judges
        </SectionTitle>
        <p className="text-sm text-muted-foreground">
          Send invites by email. They can join as a participant or judge.
        </p>
      </header>
      <div className="space-y-6">
        {isHost && (
          <form onSubmit={handleInvite} className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 grow basis-56 space-y-2">
              <Label htmlFor="invite-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="w-[140px] space-y-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as HackathonInviteRole)}>
                <SelectTrigger id="invite-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="participant">Participant</SelectItem>
                  <SelectItem value="judge">Judge</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <GradientButton type="submit">
              Send invite
            </GradientButton>
          </form>
        )}

        <div>
          <SectionTitle as="h3" className="mb-3">
            <Mail className="w-4 h-4" />
            Invitations ({invitations.length})
          </SectionTitle>
          {invitations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invitations yet.</p>
          ) : (
            <ul className="space-y-2">
              {invitations.map((inv) => (
                <li
                  key={inv.id}
                  className="brand-toolbar brand-inset text-sm"
                >
                  <span className="min-w-0 break-words">{inv.email}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      {inv.role}
                    </Badge>
                    <Badge
                      variant={inv.status === 'accepted' ? 'default' : inv.status === 'declined' ? 'destructive' : 'outline'}
                    >
                      {inv.status}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </GlowCard>
  );
}
