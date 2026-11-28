import { useState, useEffect, useCallback, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Hash, Trophy, Users, Send, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui-brand';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  apiGetRooms,
  apiJoinRoom,
  apiGetMessages,
  type Room,
  type Message,
} from '../services/community-api';
import { useCommunitySocket } from '../hooks/useCommunitySocket';
import './community.css';

const API_BASE = '';

export function CommunityView() {
  const { isAuthenticated, user } = useAuthStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [conversationOpen, setConversationOpen] = useState(false);
  const backRef = useRef<HTMLButtonElement>(null);
  const roomButtonRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { connected, joinRoom, sendMessage, onMessage } = useCommunitySocket();

  const userId = user?.id ?? '';
  const userName = user?.name ?? null;
  const roomId = selectedRoom?.id;

  useEffect(() => {
    if (roomId === undefined || !window.matchMedia('(max-width: 767px)').matches) return;
    const target = conversationOpen ? backRef : roomButtonRef;
    target.current?.focus({ preventScroll: true });
  }, [conversationOpen, roomId]);

  // Fetch rooms (public + hackathon)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingRooms(true);
      try {
        const list = await apiGetRooms();
        if (!cancelled) setRooms(list);
      } catch (_) {
        if (!cancelled) setRooms([]);
      } finally {
        if (!cancelled) setLoadingRooms(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // When selecting a room: join, fetch history, subscribe to socket messages
  useEffect(() => {
    if (roomId === undefined || !userId) return;
    (async () => {
      setLoadingMessages(true);
      try {
        await apiJoinRoom(roomId, userId);
        joinRoom(roomId, userId, userName ?? undefined);
        const list = await apiGetMessages(roomId, { limit: 50 });
        setMessages(list);
      } catch (_) {
        setMessages([]);
      } finally {
        setLoadingMessages(false);
      }
    })();
  }, [roomId, userId, userName, joinRoom]);

  // Real-time: append messages from socket
  useEffect(() => {
    if (roomId === undefined) return;
    const unsub = onMessage((msg) => {
      if (msg.roomId === roomId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    });
    return unsub;
  }, [roomId, onMessage]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || !selectedRoom || !userId || sending) return;
    setSending(true);
    setInput('');
    try {
      sendMessage(selectedRoom.id, userId, userName, text);
      // Optimistic: message will appear via socket or we could add locally
    } catch (_) {
      setInput(text);
    } finally {
      setSending(false);
    }
  }, [input, selectedRoom, userId, userName, sending, sendMessage]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const publicRooms = rooms.filter((r) => r.type === 'public');
  const forumRooms = rooms.filter((r) => r.type === 'forum');
  const hackathonRooms = rooms.filter((r) => r.type === 'hackathon');

  return (
    <section aria-labelledby="community-title" className="brand-glass brand-glow flex h-full min-h-0 flex-col overflow-hidden">
      <header className="relative isolate flex shrink-0 items-center gap-2 overflow-hidden border-b px-4 py-3">
        <span aria-hidden="true" className="brand-artwork pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/3 [mask-image:linear-gradient(to_right,transparent,black)]" />
        <MessageCircle className="brand-highlight h-5 w-5" aria-hidden="true" />
        <h1 id="community-title" className="brand-section-title brand-gradient">Community</h1>
        {connected && (
          <span className="brand-highlight ml-auto flex items-center gap-1.5 rounded-full border border-current bg-background px-2.5 py-0.5 font-mono text-xs">
            <span className="h-2 w-2 rounded-full bg-current" />
            Live
          </span>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <aside
          aria-label="Rooms"
          className={cn(
            'scrollbar-thin min-h-0 min-w-0 overflow-y-auto overscroll-contain bg-muted/20 md:block md:w-56 md:border-r lg:w-64',
            conversationOpen ? 'hidden' : 'w-full'
          )}
        >
          {loadingRooms ? (
            <div className="flex items-center justify-center gap-2 p-4 text-muted-foreground">
              <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
              Loading rooms…
            </div>
          ) : (
            <div className="space-y-4 p-2">
              {[
                { title: 'Public', items: publicRooms, Icon: Users, RoomIcon: Hash },
                { title: 'Forums', items: forumRooms, Icon: MessageCircle, RoomIcon: Hash },
                { title: 'Hackathons', items: hackathonRooms, Icon: Trophy, RoomIcon: Trophy },
              ].map(({ title, items, Icon, RoomIcon }) => items.length > 0 && (
                <div key={title}>
                  <h2 className="brand-label flex items-center gap-2 px-2 py-1">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {title}
                  </h2>
                  <div className="mt-1 space-y-0.5">
                    {items.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        ref={roomId === r.id ? roomButtonRef : undefined}
                        aria-pressed={roomId === r.id}
                        onClick={() => {
                          setSelectedRoom(r);
                          setConversationOpen(true);
                        }}
                        className="brand-choice brand-focus flex w-full items-center gap-2"
                      >
                        <RoomIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{r.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {rooms.length === 0 && (
                <p className="px-2 py-4 text-sm text-muted-foreground">
                  No rooms yet. Public and hackathon rooms will appear here.
                </p>
              )}
            </div>
          )}
        </aside>

        <div className={cn('min-h-0 min-w-0 flex-1 flex-col md:flex', conversationOpen ? 'flex' : 'hidden')}>
          {selectedRoom ? (
            <>
              <div className="flex shrink-0 items-center gap-2 border-b bg-muted/20 px-3 py-2">
                <Button
                  ref={backRef}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0 md:hidden"
                  aria-label="Back to rooms"
                  onClick={() => setConversationOpen(false)}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold leading-tight">{selectedRoom.name}</h2>
                  {selectedRoom.description && (
                    <p className="truncate text-xs text-muted-foreground">{selectedRoom.description}</p>
                  )}
                </div>
              </div>
              <div
                ref={scrollRef}
                role="region"
                aria-label="Messages"
                tabIndex={0}
                className="brand-focus scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4"
              >
                {loadingMessages ? (
                  <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
                    <Loader2 className="w-5 h-5 motion-safe:animate-spin" />
                    Loading messages…
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          'flex flex-col max-w-[85%]',
                          m.userId === userId ? 'ml-auto items-end' : 'items-start'
                        )}
                      >
                        <span className="brand-muted mb-1 text-xs font-medium">
                          {m.userName || m.userId}
                        </span>
                        <div
                          className={cn(
                            'max-w-full whitespace-pre-wrap rounded-xl border px-3 py-2 text-sm leading-relaxed',
                            m.userId === userId
                              ? 'rounded-br-sm border-primary/30 bg-primary/10 text-foreground'
                              : 'rounded-bl-sm border-border bg-muted'
                          )}
                        >
                          {m.content}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 gap-2 border-t bg-background/60 p-2 sm:p-3">
                <Input
                  aria-label="Message"
                  placeholder="Type a message…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  className="min-w-0 flex-1 rounded-xl"
                  disabled={sending}
                />
                <Button
                  size="icon"
                  aria-label="Send message"
                  onClick={handleSend}
                  disabled={!input.trim() || sending}
                  className="brand-focus shrink-0 rounded-xl"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 motion-safe:animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <EmptyState icon={MessageCircle} title="Select a room to start chatting" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
