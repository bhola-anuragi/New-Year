import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Heart, Search, Send, Share2, Trash2 } from 'lucide-react';
import { Wish, WishCategory } from '../types';

const STORAGE_KEY = 'naya_saal_2027_wishes_v1';

const CATEGORY_OPTIONS: { value: 'all' | WishCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'friendship', label: 'Friendship' },
  { value: 'family', label: 'Family' },
  { value: 'love', label: 'Love' },
  { value: 'success', label: 'Success' },
];

const QUICK_TEMPLATES: { label: string; text: string; category: WishCategory }[] = [
  {
    label: 'Dost ke liye',
    text: 'Naya saal 2027 mubarak bhai! Is saal humari dosti aur yaadein dono double honi chahiye.',
    category: 'friendship',
  },
  {
    label: 'Family wish',
    text: 'Wishing our whole family a peaceful, healthy, and bright 2027 filled with laughter and good times.',
    category: 'family',
  },
  {
    label: 'Big dreams',
    text: 'May 2027 turn your late-night hard work into proud milestones. Keep shining and stay fearless.',
    category: 'success',
  },
  {
    label: 'Warm note',
    text: 'Har naya din tumhare liye khushiyan aur sukoon lekar aaye. Happy New Year 2027!',
    category: 'love',
  },
];

const SEED_WISHES: Wish[] = [
  {
    id: 'seed-1',
    from: 'Aarav',
    to: 'Rohan & Gang',
    message:
      'Naya saal 2027 mubarak doston! Chai tapri wali baatein aur midnight road trips is saal bhi chalti rehni chahiye.',
    category: 'friendship',
    createdAt: new Date(2026, 11, 28, 21, 15).getTime(),
    likes: 18,
  },
  {
    id: 'seed-2',
    from: 'Meera',
    to: 'Mom & Dad',
    message:
      'Thank you for being my constant strength through every chapter. Wishing you both good health and calm mornings in 2027.',
    category: 'family',
    createdAt: new Date(2026, 11, 28, 18, 40).getTime(),
    likes: 24,
  },
  {
    id: 'seed-3',
    from: 'Kabir',
    to: 'Ananya',
    message:
      'Every year gets brighter with you beside me. Here is to new cities, quiet sunsets, and 365 more laughs in 2027.',
    category: 'love',
    createdAt: new Date(2026, 11, 28, 15, 20).getTime(),
    likes: 31,
  },
  {
    id: 'seed-4',
    from: 'Dev',
    to: 'Team Horizon',
    message:
      '2026 taught us resilience. Wishing everyone bold ideas, shipped dreams, and genuine growth all through 2027.',
    category: 'success',
    createdAt: new Date(2026, 11, 27, 23, 5).getTime(),
    likes: 12,
  },
];

function formatWishDate(ts: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(ts));
}

function buildShareUrl(wish: Pick<Wish, 'from' | 'to' | 'message'>): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('from', wish.from);
  url.searchParams.set('to', wish.to);
  url.searchParams.set('msg', wish.message);
  return url.toString();
}

interface WishesSectionProps {
  onWishSent: () => void;
  prefillTo?: string;
}

export function WishesSection({ onWishSent, prefillTo }: WishesSectionProps) {
  const [wishes, setWishes] = useState<Wish[]>(() => {
    if (typeof window === 'undefined') return SEED_WISHES;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Wish[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage parsing issues
    }
    return SEED_WISHES;
  });

  const [fromName, setFromName] = useState('');
  const [toName, setToName] = useState(prefillTo ?? '');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<WishCategory>('friendship');
  const [formError, setFormError] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [lastCreatedWish, setLastCreatedWish] = useState<Wish | null>(null);

  const [filterCategory, setFilterCategory] = useState<'all' | WishCategory>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'liked'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);

  useEffect(() => {
    if (prefillTo) {
      setToName(prefillTo);
    }
  }, [prefillTo]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishes]);

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wishes
      .filter((item) => {
        if (filterCategory !== 'all' && item.category !== filterCategory) {
          return false;
        }
        if (!q) return true;
        return (
          item.from.toLowerCase().includes(q) ||
          item.to.toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'liked') {
          return b.likes - a.likes || b.createdAt - a.createdAt;
        }
        return b.createdAt - a.createdAt;
      });
  }, [wishes, filterCategory, searchQuery, sortBy]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanFrom = fromName.trim();
    const cleanTo = toName.trim();
    const cleanMessage = message.trim();

    if (!cleanFrom || !cleanTo || !cleanMessage) {
      setFormError('Please fill in your name, your friend’s name, and a message.');
      return;
    }
    if (cleanMessage.length > 280) {
      setFormError('Please keep your wish within 280 characters.');
      return;
    }

    const newWish: Wish = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      from: cleanFrom,
      to: cleanTo,
      message: cleanMessage,
      category,
      createdAt: Date.now(),
      likes: 1,
      likedByMe: true,
      isUserCreated: true,
    };

    setWishes((prev) => [newWish, ...prev]);
    setLastCreatedWish(newWish);
    setFromName('');
    setToName('');
    setMessage('');
    setFormError('');
    setStatusNote(`Wish added for ${cleanTo}. Copy the link below to send it directly.`);
    onWishSent();
  };

  const handleLike = (id: string) => {
    setWishes((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const nextLiked = !w.likedByMe;
        return {
          ...w,
          likedByMe: nextLiked,
          likes: Math.max(0, w.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  };

  const handleDelete = (id: string) => {
    setWishes((prev) => prev.filter((w) => w.id !== id));
    if (lastCreatedWish?.id === id) {
      setLastCreatedWish(null);
    }
  };

  const handleCopyText = async (wish: Wish) => {
    const text = `Happy New Year 2027, ${wish.to}! — "${wish.message}" (from ${wish.from})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(wish.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === wish.id ? null : curr)), 2000);
    } catch {
      setStatusNote('Copy unavailable in this browser.');
    }
  };

  const handleShareLink = async (wish: Wish) => {
    const url = buildShareUrl(wish);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `New Year 2027 Wish for ${wish.to}`,
          text: `${wish.from} sent a New Year 2027 wish to ${wish.to}: "${wish.message}"`,
          url,
        });
        setSharedId(wish.id);
        window.setTimeout(() => setSharedId((curr) => (curr === wish.id ? null : curr)), 2000);
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSharedId(wish.id);
      window.setTimeout(() => setSharedId((curr) => (curr === wish.id ? null : curr)), 2000);
    } catch {
      setStatusNote('Could not copy share link automatically.');
    }
  };

  return (
    <section
      id="wishes"
      className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-5 py-20 sm:px-8 lg:py-24"
    >
      <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
            Community Wishes · Saved on this device
          </p>
          <h2 className="font-display mt-2 text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-tight text-white [text-wrap:balance]">
            Send a Wish to Your Friends
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Apne doston aur family ke liye 2027 ka message likhein, wall par post
            karein, aur shareable greeting link unko bhejein.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-mono-num text-slate-200">{wishes.length}</span>
          <span>wishes on this wall</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-[#0c111d] p-6 sm:p-7 lg:col-span-5"
          noValidate
        >
          <h3 className="font-display text-lg font-semibold text-white">
            Write a New Year Message
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Posting launches a glowing firework burst in the sky.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-300">
                Your Name
              </span>
              <input
                type="text"
                maxLength={40}
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="e.g. Bhola"
                className="accent-border-focus w-full rounded-lg border border-white/12 bg-[#070a12] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-300">
                Friend’s Name
              </span>
              <input
                type="text"
                maxLength={40}
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                placeholder="e.g. Rahul"
                className="accent-border-focus w-full rounded-lg border border-white/12 bg-[#070a12] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">
              Category
            </span>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#070a12] p-1">
              {CATEGORY_OPTIONS.filter((c) => c.value !== 'all').map((opt) => {
                const active = category === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCategory(opt.value as WishCategory)}
                    className={`whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[#05080f]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="mt-4 block">
            <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
              <span>Message</span>
              <span className="font-mono-num text-slate-500">
                {message.length}/280
              </span>
            </span>
            <textarea
              rows={4}
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your New Year 2027 wish..."
              className="accent-border-focus w-full resize-none rounded-lg border border-white/12 bg-[#070a12] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-slate-500 transition-colors focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          {/* Quick templates */}
          <div className="mt-3">
            <span className="mb-1.5 block text-xs text-slate-400">
              Quick ideas
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setMessage(tpl.text);
                    setCategory(tpl.category);
                    setFormError('');
                  }}
                  className="whitespace-nowrap rounded-md border border-white/10 bg-[#070a12] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-[var(--accent)]/50 hover:text-white"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="neon-btn-primary accent-border-focus mt-5 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-3 text-sm font-semibold"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send Wish</span>
          </button>

          {statusNote && (
            <div className="animate-celebrate-in mt-4 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-3 text-xs text-slate-200">
              <p>{statusNote}</p>
              {lastCreatedWish && (
                <button
                  type="button"
                  onClick={() => void handleShareLink(lastCreatedWish)}
                  className="mt-2 inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
                >
                  {sharedId === lastCreatedWish.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Greeting link copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy share link for {lastCreatedWish.to}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </form>

        {/* Wishes Wall */}
        <div className="lg:col-span-7">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0c111d] p-1">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = filterCategory === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFilterCategory(opt.value)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white/12 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-44 sm:flex-none">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search wishes"
                  aria-label="Search wishes"
                  className="accent-border-focus w-full rounded-lg border border-white/10 bg-[#0c111d] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setSortBy((prev) => (prev === 'newest' ? 'liked' : 'newest'))
                }
                className="whitespace-nowrap rounded-lg border border-white/10 bg-[#0c111d] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                {sortBy === 'newest' ? 'Newest' : 'Most Liked'}
              </button>
            </div>
          </div>

          {filteredWishes.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0c111d] px-6 py-12 text-center">
              <p className="font-display text-base font-semibold text-white">
                No wishes match your filter
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Try clearing the search or post the first wish in this category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:border-[var(--accent)]"
              >
                Show all wishes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredWishes.map((wish) => (
                <article
                  key={wish.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0c111d] p-5 transition-colors duration-200 hover:border-[var(--accent)]/40"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                      <span className="font-medium text-slate-200">
                        To {wish.to}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{wish.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatWishDate(wish.createdAt)}</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-100">
                      “{wish.message}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3.5">
                    <span className="text-xs text-slate-400">
                      From <span className="font-medium text-slate-200">{wish.from}</span>
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleLike(wish.id)}
                        aria-label={`Like wish from ${wish.from}`}
                        aria-pressed={Boolean(wish.likedByMe)}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          wish.likedByMe
                            ? 'text-[var(--accent)]'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            wish.likedByMe ? 'fill-current' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-mono-num">{wish.likes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyText(wish)}
                        aria-label={`Copy wish from ${wish.from}`}
                        title="Copy wish text"
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/6 hover:text-white"
                      >
                        {copiedId === wish.id ? (
                          <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleShareLink(wish)}
                        aria-label={`Share greeting link for ${wish.to}`}
                        title="Copy greeting link"
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/6 hover:text-white"
                      >
                        {sharedId === wish.id ? (
                          <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        ) : (
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {wish.isUserCreated && (
                        <button
                          type="button"
                          onClick={() => handleDelete(wish.id)}
                          aria-label={`Delete wish for ${wish.to}`}
                          title="Delete wish"
                          className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
