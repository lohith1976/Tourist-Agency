import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, PhoneCall, ArrowRight } from 'lucide-react';
import { apiFetch, formatINR } from '../lib/api';

const QUICK_PROMPTS = [
  'Best Kashmir tours?',
  'Kerala or Bali honeymoon?',
  'Packages under ₹30,000',
  'Request a Callback',
];

export default function TravelChatbot({ onOpenEnquiry }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Namaste! I am Aria, your Pack Your Bags travel assistant. Ask me about Indian destinations, budgets, or tour packages.',
      packages: [],
    },
  ]);

  async function handleSend(textOverride) {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    if (!textOverride) setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: query }]);

    if (query.toLowerCase().includes('callback') || query.toLowerCase().includes('call me')) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'I can connect you with our holiday specialist right away. Click below to request an instant callback.',
          showCallbackCta: true,
        },
      ]);
      return;
    }

    setLoading(true);
    try {
      const lower = query.toLowerCase();
      const budgetMatch = lower.match(/(\d[\d,]{3,})/);
      const maxPrice = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : null;

      const knownDests = [
        'kashmir', 'munnar', 'alleppey', 'ooty', 'kodaikanal', 'coorg',
        'manali', 'jaipur', 'udaipur', 'agra', 'goa', 'darjeeling',
        'bali', 'thailand', 'singapore', 'kerala', 'rajasthan',
      ];
      const matchedDest = knownDests.find((d) => lower.includes(d));

      const params = new URLSearchParams();
      if (matchedDest === 'kerala') params.set('q', 'Kerala');
      else if (matchedDest === 'rajasthan') params.set('q', 'Rajasthan');
      else if (matchedDest) params.set('q', matchedDest);
      if (maxPrice) params.set('max_price', String(maxPrice));
      if (lower.includes('honeymoon')) params.set('theme', 'Honeymoon');
      else if (lower.includes('family')) params.set('theme', 'Family');

      const data = await apiFetch(`/api/packages?${params.toString()}`);
      const top = (data.packages || []).slice(0, 3);

      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text:
            top.length > 0
              ? `Here ${top.length === 1 ? 'is' : 'are'} ${top.length} curated tour package${top.length > 1 ? 's' : ''} matching "${query}":`
              : `I couldn't find an exact package match for "${query}", but our specialists can customise an itinerary for you.`,
          packages: top,
          showCallbackCta: top.length === 0,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Sorry, I had trouble searching packages right now. You can browse all packages or request a callback.',
          showCallbackCta: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0054A6] hover:bg-[#003B75] text-white text-xs font-semibold shadow-lg border-2 border-[#F7B500] transition cursor-pointer"
        aria-label="Open Travel Assistant Chatbot"
      >
        <MessageCircle className="w-4 h-4 text-[#F7B500]" />
        <span className="hidden sm:inline">Ask Aria · Travel Assistant</span>
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-xl shadow-2xl border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[75vh]">
          {/* Header */}
          <div className="bg-[#0054A6] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F7B500] text-[#003B75] flex items-center justify-center font-bold text-sm">
                A
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">Aria · Travel Assistant</p>
                <p className="text-[11px] text-white/80">Instant package &amp; destination help</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              aria-label="Close chatbot"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#F4F6F9]">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0054A6] text-white'
                      : 'bg-white text-[#1E293B] border border-[#E2E8F0]'
                  }`}
                >
                  {m.text}
                </div>

                {m.packages?.length > 0 && (
                  <div className="mt-2 space-y-2 w-full">
                    {m.packages.map((p) => (
                      <Link
                        key={p.id}
                        to={`/packages/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="block bg-white rounded-lg border border-[#E2E8F0] hover:border-[#0054A6] p-2.5 transition"
                      >
                        <p className="text-xs font-semibold text-[#0054A6] line-clamp-1">{p.title}</p>
                        <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-1">
                          <span>
                            {p.duration_nights}N/{p.duration_days}D · {formatINR(p.price_per_adult)}
                          </span>
                          <span className="text-[#0054A6] font-semibold inline-flex items-center gap-0.5">
                            View <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {m.showCallbackCta && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenEnquiry?.({ type: 'callback', title: 'Request a Callback' });
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7B500] text-[#003B75] text-xs font-semibold cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Request Callback
                  </button>
                )}
              </div>
            ))}
            {loading && <p className="text-[11px] text-[#64748B]">Searching curated packages...</p>}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-[#E2E8F0] flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-full bg-[#F4F6F9] hover:bg-[#E6EEF8] text-[10px] font-medium text-[#0054A6] border border-[#E2E8F0] cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-[#E2E8F0] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Kashmir, Kerala, Bali..."
              className="flex-1 px-3 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] text-xs outline-none focus:border-[#0054A6]"
            />
            <button
              type="submit"
              disabled={loading}
              className="p-2 rounded-lg bg-[#0054A6] hover:bg-[#003B75] text-white cursor-pointer disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
