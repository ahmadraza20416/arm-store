import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, Send, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { apiFetch } from '../lib/api';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';
import { StarRating } from './StarRating';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  products?: Product[];
}

export function ArmAssistDrawer() {
  const {
    assistOpen,
    setAssistOpen,
    currentViewedProductId,
    formatPrice,
    addToCart,
  } = useStore();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [prompts, setPrompts] = useState<string[]>([
    'Is this product worth buying?',
    "Show today's best Lightning Deals",
    'Best tech & gifts under $150',
    'What coupon codes & ARM Prime perks exist?',
  ]);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm **ARM Assist**, your AI shopping assistant. Ask me to compare specs, find hardware under your budget, summarize verified reviews on the active product, or surface active coupon codes.",
    },
  ]);

  if (!assistOpen) return null;

  const sendQuery = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch<{
        reply: string;
        products: Product[];
        suggestedPrompts?: string[];
      }>('/api/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          currentProductId: currentViewedProductId,
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          products: res.products,
        },
      ]);
      if (res.suggestedPrompts && res.suggestedPrompts.length > 0) {
        setPrompts(res.suggestedPrompts);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: (err as Error).message || 'Unable to reach ARM Assist right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedText = (raw: string) => {
    return raw.split('\n').map((line, i) => {
      if (!line.trim()) return <div key={i} className="h-2" />;
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="leading-relaxed">
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} className="font-semibold text-gray-950 dark:text-white">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
        </p>
      );
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="ARM Assist AI Shopping Assistant"
    >
      <div
        className="fixed inset-0 bg-zinc-950/45 backdrop-blur-xs"
        onClick={() => setAssistOpen(false)}
      />

      <div className="relative w-full max-w-md bg-[#F7F6F2] dark:bg-[#121216] h-full shadow-2xl border-l border-[#E6E3DC] dark:border-zinc-800 flex flex-col z-10">
        {/* Liquid Glass Atelier Header */}
        <div className="px-5 py-4 bg-white dark:bg-zinc-900 text-[#141413] dark:text-white flex items-center justify-between border-b border-[#E6E3DC] dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 border border-[#F3E1B0] dark:border-amber-500/30 text-[#A16207] dark:text-amber-300 flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base leading-tight">ARM Assist AI</h2>
              <p className="text-[11px] text-[#6B6860] dark:text-zinc-400">
                {currentViewedProductId
                  ? 'Context active: Analyzing current product'
                  : 'Catalog, Flash Drops & Spec Intelligence'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssistOpen(false)}
            aria-label="Close ARM Assist"
            className="w-8 h-8 rounded-full hover:bg-[#F0EEE9] dark:hover:bg-zinc-800 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Conversation Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-sm space-y-1 ${
                  m.role === 'user'
                    ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-br-sm'
                    : 'bg-white dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800 text-[#141413] dark:text-zinc-200 rounded-bl-sm'
                }`}
              >
                {renderFormattedText(m.text)}
              </div>

              {m.products && m.products.length > 0 && (
                <div className="mt-2.5 w-full space-y-2">
                  {m.products.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                        }}
                        className="w-14 h-14 rounded-lg object-cover bg-[#F0EEE9] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={() => setAssistOpen(false)}
                          className="font-heading font-semibold text-xs text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                        >
                          {p.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-mono-num font-bold text-sm text-[#141413] dark:text-white">
                            {formatPrice(p.price)}
                          </span>
                          <StarRating rating={p.rating} size="xs" />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart({ product: p, quantity: 1 })}
                        aria-label={`Add ${p.title} to Bag`}
                        className="p-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white shrink-0 transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800 text-xs text-[#6B6860]">
              <span className="w-2 h-2 rounded-full bg-[#A16207] animate-pulse" />
              <span>Searching catalog &amp; verified reviews...</span>
            </div>
          )}
        </div>

        {/* Suggested Prompts & Input */}
        <div className="p-4 border-t border-[#E6E3DC] dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {prompts.map((pr) => (
              <button
                key={pr}
                type="button"
                onClick={() => sendQuery(pr)}
                className="px-3 py-1 rounded-full bg-[#F7F6F2] dark:bg-zinc-800 border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] hover:text-[#A16207] dark:hover:text-amber-400 text-[11px] font-medium text-[#6B6860] dark:text-zinc-300 transition-colors"
              >
                {pr}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="arm-assist-input" className="sr-only">
              Ask ARM Assist a shopping question
            </label>
            <input
              id="arm-assist-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'Best headphones under $300'..."
              className="flex-1 px-4 py-2.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-sm focus:outline-none focus:border-[#A16207]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
