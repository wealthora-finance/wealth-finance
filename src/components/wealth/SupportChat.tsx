import { useState } from 'react';
import type { FormEvent } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const faqReply = (question: string) => {
  const text = question.toLowerCase();

  if (/\b(deposit|maya|gcash|payment|pay)\b/.test(text)) {
    return 'For a deposit, choose Maya or GCash in the deposit form. Both use account number 09602215246. Enter at least ₱100 and the payment reference number; an admin reviews the request.';
  }
  if (/\b(withdraw|withdrawal|cash out)\b/.test(text)) {
    return 'Withdrawals require at least ₱100 and are reviewed by an admin. Enter your receiving account details in the withdrawal form. Never share your password.';
  }
  if (/\b(sign.?up|register|bonus|bunos)\b/.test(text)) {
    return 'New accounts receive a one-time ₱100 sign-up bonus when the account is created.';
  }
  if (/\b(daily|check.?in)\b/.test(text)) {
    return 'Use Daily check-in on the Home screen once each day to receive a bonus of ₱2 to ₱10.';
  }
  if (/\b(invite|referral|team|invite code)\b/.test(text)) {
    return 'Open the Team section and choose Copy invite link to share your personal referral link.';
  }
  if (/\b(login|log in|sign.?in|password|phone|account)\b/.test(text)) {
    return 'Sign in with the country code and phone number used when registering, plus your password. Never share your password in chat.';
  }

  return 'I can answer basic questions about deposits, withdrawals, bonuses, daily check-in, login, and referrals. For account-specific help, contact the official support channel: https://t.me/+7U2yMTMPlrY3YmNl';
};

const SupportChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! How can I help you today?' },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy || !supabase) return;

    const nextMessages = [...messages, { role: 'user' as const, content }];
    setMessages(nextMessages);
    setDraft('');

    if (fallbackMode) {
      setMessages((current) => [...current, { role: 'assistant', content: faqReply(content) }]);
      return;
    }

    setBusy(true);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke<{
        reply?: string;
      }>('support-chat', {
        body: { messages: nextMessages.slice(-12) },
      });
      if (invokeError) throw invokeError;
      const reply = data?.reply;
      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('Support did not return a reply. Please try again.');
      }
      setMessages((current) => [...current, { role: 'assistant', content: reply.trim() }]);
    } catch {
      setFallbackMode(true);
      setMessages((current) => [...current, { role: 'assistant', content: faqReply(content) }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open && (
        <section
          aria-label="Customer support chat"
          className="mb-3 flex h-[min(30rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:w-96"
        >
          <header className="flex items-center justify-between bg-brand-green px-4 py-3 text-brand-surface">
            <div>
              <h2 className="font-semibold">Wealth Finance support</h2>
              <p className="text-xs opacity-80">Ask us a question</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support chat"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {fallbackMode && (
              <p className="rounded-lg bg-brand-rust/15 px-3 py-2 text-xs text-foreground">
                Basic FAQ mode: live chat is temporarily unavailable.
              </p>
            )}
            {messages.map((message, index) => (
              <p
                key={`${index}-${message.role}`}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                  message.role === 'user'
                    ? 'ml-auto bg-brand-green text-brand-surface'
                    : 'bg-muted text-foreground'
                }`}
              >
                {message.content}
              </p>
            ))}
            {busy && <p className="text-sm text-muted-foreground">Support is typing…</p>}
          </div>

          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={busy}
              aria-label="Message customer support"
              placeholder="Type your question…"
              className="min-h-11 min-w-0 flex-1 rounded-full bg-muted px-4 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={busy || !draft.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-green text-brand-surface disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'Close support chat' : 'Open support chat'}
        aria-expanded={open}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-rust text-brand-green shadow-lg hover:opacity-90"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
};

export default SupportChat;
