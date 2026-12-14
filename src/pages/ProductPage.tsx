import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Zap,
  Heart,
  Scale,
  Share2,
  Maximize2,
  X,
  MapPin,
  ShieldCheck,
  RotateCcw,
  Truck,
  ThumbsUp,
  CheckCircle2,
  Sparkles,
  Store,
  Plus,
  Minus,
  ChevronDown,
  MessageSquare,
  Award,
  Flame,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, ProductOffer, Question, Review } from '../types';
import { apiFetch } from '../lib/api';
import { StarRating } from '../components/StarRating';
import { PrimeBadge } from '../components/Logo';
import { PriceHistoryCard } from '../components/PriceHistoryCard';
import { FALLBACK_PRODUCT_SVG, getTomorrowDeliveryString } from '../lib/format';

interface ProductDetailPayload {
  product: Product;
  offers: ProductOffer[];
  similarProducts: Product[];
  frequentlyBoughtTogether: Product[];
  reviews: Review[];
  ratingBreakdown: Record<number, number>;
  questions: Question[];
}

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    user,
    formatPrice,
    deliveryLocation,
    addToCart,
    addBundleToCart,
    wishlistIds,
    toggleWishlist,
    compareList,
    toggleCompare,
    recordView,
    setCurrentViewedProductId,
    setAssistOpen,
    notify,
  } = useStore();

  const [data, setData] = useState<ProductDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [purchaseMode, setPurchaseMode] = useState<'onetime' | 'subscribe'>('onetime');
  const [subInterval, setSubInterval] = useState('Every 1 month');
  const [quantity, setQuantity] = useState(1);
  const [activeOffer, setActiveOffer] = useState<ProductOffer | null>(null);
  const [showOtherSellers, setShowOtherSellers] = useState(false);
  const [bundleChecked, setBundleChecked] = useState<Record<number, boolean>>({});
  const [starFilter, setStarFilter] = useState<number | null>(null);

  // Review Form
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  // Q&A Search & Form
  const [qaSearch, setQaSearch] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [answerDrafts, setAnswerDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    apiFetch<ProductDetailPayload>(`/api/products/${slug}`)
      .then((res) => {
        setData(res);
        setActiveImage(res.product.images[0] || res.product.image);
        const defaults: Record<string, string> = {};
        for (const v of res.product.variants) {
          if (v.options[0]) defaults[v.name] = v.options[0];
        }
        setSelectedOptions(defaults);
        setActiveOffer(res.offers[0] || null);
        setPurchaseMode('onetime');
        setQuantity(1);
        const bInit: Record<number, boolean> = { [res.product.id]: true };
        for (const bp of res.frequentlyBoughtTogether) bInit[bp.id] = true;
        setBundleChecked(bInit);

        recordView(res.product.id);
        setCurrentViewedProductId(res.product.id);
      })
      .catch(() => {
        setData(null);
      })
      .finally(() => setLoading(false));

    return () => {
      setCurrentViewedProductId(null);
    };
  }, [slug, recordView, setCurrentViewedProductId]);

  useEffect(() => {
    if (!lightboxOpen || !data) return;
    const imgs = data.product.images.length > 0 ? data.product.images : [data.product.image];
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && imgs.length > 1) {
        setActiveImage((curr) => {
          const i = Math.max(0, imgs.indexOf(curr || imgs[0]));
          return imgs[(i + 1) % imgs.length];
        });
      } else if (e.key === 'ArrowLeft' && imgs.length > 1) {
        setActiveImage((curr) => {
          const i = Math.max(0, imgs.indexOf(curr || imgs[0]));
          return imgs[(i - 1 + imgs.length) % imgs.length];
        });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxOpen, data]);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-6 w-64 bg-[#E6E3DC] dark:bg-zinc-800 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 aspect-square rounded-3xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
          <div className="lg:col-span-4 space-y-4">
            <div className="h-10 bg-[#E6E3DC] dark:bg-zinc-800 rounded animate-pulse" />
            <div className="h-40 bg-[#E6E3DC] dark:bg-zinc-800 rounded animate-pulse" />
          </div>
          <div className="lg:col-span-3 h-96 rounded-3xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#141413] dark:text-white">Product Not Found</h1>
        <Link to="/catalog" className="inline-block px-6 py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-semibold text-sm transition-colors">
          Return to ARM Catalog
        </Link>
      </div>
    );
  }

  const { product, offers, similarProducts, frequentlyBoughtTogether, reviews, ratingBreakdown, questions } = data;
  const delivery = getTomorrowDeliveryString();
  const variantString = Object.values(selectedOptions).filter(Boolean).join(' / ');
  const baseOfferPrice = activeOffer ? activeOffer.price : product.price;
  const subPrice = Number((baseOfferPrice * 0.9).toFixed(2));
  const finalUnitPrice = purchaseMode === 'subscribe' ? subPrice : baseOfferPrice;
  const isWishlisted = wishlistIds.has(product.id);
  const isCompared = compareList.some((c) => c.id === product.id);

  const handleBuyNow = () => {
    const directPayload = {
      product_id: product.id,
      title: product.title,
      image: product.image,
      brand: product.brand,
      quantity,
      selected_variant: variantString,
      is_subscription: purchaseMode === 'subscribe',
      subscription_interval: subInterval,
      seller_name: activeOffer?.seller_name || product.seller_name,
      unit_price_override: baseOfferPrice,
    };
    sessionStorage.setItem('arm_direct_buy', JSON.stringify(directPayload));
    navigate('/checkout?mode=direct');
  };

  const allBundleCandidates = [product, ...frequentlyBoughtTogether];
  const chosenBundle = allBundleCandidates.filter((p) => bundleChecked[p.id]);
  const bundleTotal = chosenBundle.reduce((sum, p) => sum + p.price, 0);

  const filteredReviews = starFilter ? reviews.filter((r) => r.rating === starFilter) : reviews;
  const filteredQuestions = qaSearch.trim()
    ? questions.filter(
        (q) =>
          q.question.toLowerCase().includes(qaSearch.toLowerCase()) ||
          q.answers.some((a) => a.answer.toLowerCase().includes(qaSearch.toLowerCase()))
      )
    : questions;

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in (or click 1-Click Demo Login in Header) to post a review.', 'info');
      return;
    }
    setSubmittingRev(true);
    try {
      const res = await apiFetch<{
        reviews: Review[];
        stats: { avg_rating: number; total_reviews: number };
      }>(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: revRating,
          title: revTitle,
          comment: revComment,
          variant_label: variantString,
        }),
      });
      const nextBreakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      for (const r of res.reviews) nextBreakdown[r.rating] = (nextBreakdown[r.rating] || 0) + 1;
      setData({
        ...data,
        product: { ...product, rating: res.stats.avg_rating, review_count: res.stats.total_reviews },
        reviews: res.reviews,
        ratingBreakdown: nextBreakdown,
      });
      setRevTitle('');
      setRevComment('');
      notify('Thank you! Your customer review is now live.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  const handleHelpful = async (reviewId: number) => {
    try {
      const res = await apiFetch<{ review: { id: number; helpful_count: number } }>(
        `/api/reviews/${reviewId}/helpful`,
        { method: 'POST' }
      );
      setData({
        ...data,
        reviews: data.reviews.map((r) =>
          r.id === reviewId ? { ...r, helpful_count: res.review.helpful_count } : r
        ),
      });
    } catch {
      // ignore
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Sign in to ask a question to the seller & community.', 'info');
      return;
    }
    try {
      const res = await apiFetch<{ questions: Question[] }>(`/api/products/${product.id}/questions`, {
        method: 'POST',
        body: JSON.stringify({ question: newQuestion }),
      });
      setData({ ...data, questions: res.questions });
      setNewQuestion('');
      notify('Question posted to Customer Q&A!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handlePostAnswer = async (questionId: number) => {
    if (!user) {
      notify('Sign in to answer community questions.', 'info');
      return;
    }
    const draft = answerDrafts[questionId];
    if (!draft?.trim()) return;
    try {
      const res = await apiFetch<{ questions: Question[] }>(`/api/questions/${questionId}/answers`, {
        method: 'POST',
        body: JSON.stringify({ answer: draft }),
      });
      setData({ ...data, questions: res.questions });
      setAnswerDrafts((prev) => ({ ...prev, [questionId]: '' }));
      notify('Answer published!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const galleryImages = product.images.length > 0 ? product.images : [product.image];
  const compareMatrixItems = [product, ...similarProducts.slice(0, 3)];
  const matrixSpecKeys = Array.from(new Set(compareMatrixItems.flatMap((p) => Object.keys(p.specs || {})))).slice(0, 6);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6B6860] dark:text-zinc-400 flex-wrap">
        <Link to="/" className="hover:text-[#A16207] dark:hover:text-amber-400 transition-colors">ARM Store</Link>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <Link to={`/catalog?category=${encodeURIComponent(product.category)}`} className="hover:text-[#A16207] dark:hover:text-amber-400 transition-colors">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <Link
          to={`/catalog?category=${encodeURIComponent(product.category)}&subcategory=${encodeURIComponent(product.subcategory)}`}
          className="hover:text-[#A16207] dark:hover:text-amber-400 font-semibold text-[#141413] dark:text-zinc-200 transition-colors"
        >
          {product.subcategory}
        </Link>
      </nav>

      {/* CORE 3-COLUMN PDP LAYOUT: GALLERY (5) | SPECS & VARIANTS (4) | THE BUY BOX (3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive Multi-Image Gallery */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-3">
          <div className="group relative aspect-square rounded-3xl overflow-hidden bg-[#F0EEE9] dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800 shadow-xs">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open fullscreen product gallery"
              className="block w-full h-full cursor-zoom-in"
            >
              <img
                src={activeImage || product.image}
                alt={product.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
            <div className="absolute top-3.5 right-3.5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle Wishlist"
                className={`w-10 h-10 rounded-full flex items-center justify-center border backdrop-blur-md transition-colors ${
                  isWishlisted
                    ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/60 dark:border-rose-800 dark:text-rose-400'
                    : 'liquid-glass-card border-[#E6E3DC] dark:border-zinc-700 text-[#141413]/85 dark:text-zinc-200 hover:border-[#A16207]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-600' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                aria-label="Add to Compare Tray"
                className={`w-10 h-10 rounded-full flex items-center justify-center border backdrop-blur-md transition-colors ${
                  isCompared
                    ? 'bg-[#A16207] border-[#A16207] text-white'
                    : 'liquid-glass-card border-[#E6E3DC] dark:border-zinc-700 text-[#141413]/85 dark:text-zinc-200 hover:border-[#A16207]'
                }`}
              >
                <Scale className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  notify('Product link copied to clipboard!');
                }}
                aria-label="Share product link"
                title="Copy product link"
                className="w-10 h-10 rounded-full flex items-center justify-center border backdrop-blur-md liquid-glass-card border-[#E6E3DC] dark:border-zinc-700 text-[#141413]/85 dark:text-zinc-200 hover:border-[#A16207] transition-colors"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Expand image view"
              className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass-card border border-[#E6E3DC] dark:border-zinc-700 text-[11px] font-heading font-semibold text-[#141413] dark:text-zinc-200 hover:border-[#A16207] transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Zoom</span>
            </button>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  aria-label={`View product image ${i + 1}`}
                  className={`w-18 h-18 rounded-2xl overflow-hidden border-2 shrink-0 transition-all bg-[#F0EEE9] dark:bg-zinc-900 ${
                    activeImage === img
                      ? 'border-[#A16207] ring-2 ring-[#A16207]/20'
                      : 'border-[#E6E3DC] dark:border-zinc-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center: Product Details, Variants, Highlights & Technical Specs */}
        <div className="lg:col-span-4 space-y-5">
          <div className="space-y-2">
            <Link
              to={`/catalog?brand=${encodeURIComponent(product.brand)}`}
              className="text-xs font-display font-bold uppercase tracking-wider text-[#A16207] dark:text-amber-400 hover:underline"
            >
              Visit the {product.brand} Store
            </Link>

            <h1 className="font-editorial font-semibold text-2xl sm:text-3xl leading-snug text-[#141413] dark:text-white">
              {product.title}
            </h1>

            {product.subtitle && (
              <p className="text-sm text-[#6B6860] dark:text-zinc-400">{product.subtitle}</p>
            )}

            <div className="flex items-center gap-3 flex-wrap pt-1">
              <a href="#reviews-section" className="hover:opacity-80">
                <StarRating rating={product.rating} count={product.review_count} showValue />
              </a>
              <span className="text-xs text-[#D4CEC2] dark:text-zinc-700">|</span>
              <a href="#qa-section" className="text-xs font-semibold text-[#A16207] dark:text-amber-400 hover:underline">
                {questions.length} answered questions
              </a>
              <span className="text-xs font-semibold text-[#6B6860] dark:text-zinc-400 tabular-nums">
                {product.sold_count.toLocaleString()}+ bought in past month
              </span>
            </div>

            {/* Badges Row */}
            <div className="flex flex-wrap gap-2 pt-1">
              {product.is_best_seller && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] font-display font-bold text-xs">
                  #1 Best Seller in {product.subcategory}
                </span>
              )}
              {product.is_arm_choice && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141413] dark:bg-zinc-800 text-white font-display font-semibold text-xs">
                  <Award className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>ARM&apos;s Choice</span>
                </span>
              )}
              {product.is_deal && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 font-display font-bold text-xs">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Flash Drop • {product.deal_claimed}% Claimed</span>
                </span>
              )}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="py-4 border-y border-[#E6E3DC] dark:border-zinc-800 space-y-1.5">
            <div className="flex items-baseline gap-3 flex-wrap">
              {product.discount_percent > 0 && (
                <span className="font-display font-semibold text-xl text-[#A16207] dark:text-amber-400 tabular-nums">
                  -{product.discount_percent}%
                </span>
              )}
              <span className="font-display font-bold text-3xl text-[#141413] dark:text-white tabular-nums">
                {formatPrice(finalUnitPrice)}
              </span>
            </div>
            {product.original_price > baseOfferPrice && (
              <p className="text-xs text-[#6B6860] dark:text-zinc-400 tabular-nums">
                List Price: <span className="line-through">{formatPrice(product.original_price)}</span>
              </p>
            )}
            <div className="flex items-center gap-2 pt-1">
              {product.is_prime && <PrimeBadge />}
              <span className="text-xs text-[#6B6860] dark:text-zinc-300">
                FREE Returns &amp; A-to-Z Warranty Included
              </span>
            </div>
          </div>

          {/* Variant Selectors */}
          {product.variants.length > 0 && (
            <div className="space-y-3.5">
              {product.variants.map((v) => (
                <div key={v.name} className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#6B6860] dark:text-zinc-400">
                    {v.name}: <strong className="text-[#141413] dark:text-white">{selectedOptions[v.name]}</strong>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {v.options.map((opt) => {
                      const active = selectedOptions[v.name] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOptions((prev) => ({ ...prev, [v.name]: opt }))}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-display font-semibold transition-all ${
                            active
                              ? 'border-[#A16207] bg-[#FEF9EC] dark:bg-amber-500/15 text-[#A16207] dark:text-amber-300 ring-1 ring-[#A16207]'
                              : 'border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#141413]/85 dark:text-zinc-300 hover:border-[#A16207]/60'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Ask ARM Assist About This Item */}
          <button
            type="button"
            onClick={() => setAssistOpen(true)}
            className="w-full p-3.5 rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/10 border border-[#F3E1B0] dark:border-amber-500/30/60 flex items-center justify-between gap-2 text-left hover:border-[#A16207]/40 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#A16207] dark:text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-display font-bold text-xs text-[#141413] dark:text-white">
                  Have questions about this product?
                </p>
                <p className="text-[11px] text-[#6B6860] dark:text-zinc-400">
                  Ask ARM Assist AI to summarize verified reviews or compare specs
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#A16207] dark:text-amber-400 shrink-0" aria-hidden="true" />
          </button>

          {/* About This Item Highlights */}
          {product.highlights.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-display font-bold text-base text-[#141413] dark:text-white">About this item</h2>
              <ul className="space-y-2 text-sm text-[#141413]/85 dark:text-zinc-300 list-disc pl-5">
                {product.highlights.map((hl, i) => (
                  <li key={i} className="leading-relaxed">{hl}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Technical Specifications Table */}
          {Object.keys(product.specs).length > 0 && (
            <div className="space-y-2 pt-2">
              <h2 className="font-display font-bold text-base text-[#141413] dark:text-white">Technical Specifications</h2>
              <div className="rounded-2xl border border-[#E6E3DC] dark:border-zinc-800 overflow-hidden text-xs">
                {Object.entries(product.specs).map(([k, val], idx) => (
                  <div
                    key={k}
                    className={`grid grid-cols-5 px-3.5 py-2.5 ${
                      idx % 2 === 0 ? 'bg-[#F7F6F2] dark:bg-zinc-900/60' : 'bg-white dark:bg-[#121216]'
                    }`}
                  >
                    <span className="col-span-2 font-semibold text-[#6B6860] dark:text-zinc-400">{k}</span>
                    <span className="col-span-3 font-medium text-[#141413] dark:text-zinc-100">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: STITCH ARCHITECTURAL BUY BOX */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 shadow-sm overflow-hidden">
            {/* Subscribe & Save vs One-Time Toggle */}
            {product.subscribe_save_eligible && (
              <div className="p-4 pb-0 space-y-2.5">
                <label
                  className={`block p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    purchaseMode === 'onetime'
                      ? 'border-[#A16207] bg-[#FEF9EC]/70 dark:bg-amber-500/10 ring-1 ring-[#A16207]'
                      : 'border-[#E6E3DC] dark:border-zinc-800 hover:border-[#D4CEC2]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-display font-bold text-sm text-[#141413] dark:text-white">
                      <input
                        type="radio"
                        name="buyMode"
                        checked={purchaseMode === 'onetime'}
                        onChange={() => setPurchaseMode('onetime')}
                        className="accent-[#A16207]"
                      />
                      One-Time Purchase
                    </span>
                    <span className="font-display font-bold text-base text-[#141413] dark:text-white tabular-nums">
                      {formatPrice(baseOfferPrice)}
                    </span>
                  </div>
                </label>

                <label
                  className={`block p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    purchaseMode === 'subscribe'
                      ? 'border-[#A16207] bg-[#FEF9EC] dark:bg-amber-500/15 ring-1 ring-[#A16207]'
                      : 'border-[#E6E3DC] dark:border-zinc-800 hover:border-[#D4CEC2]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-display font-bold text-sm text-[#A16207] dark:text-amber-300">
                      <input
                        type="radio"
                        name="buyMode"
                        checked={purchaseMode === 'subscribe'}
                        onChange={() => setPurchaseMode('subscribe')}
                        className="accent-[#A16207]"
                      />
                      Subscribe &amp; Save (10%)
                    </span>
                    <span className="font-display font-extrabold text-base text-[#A16207] dark:text-amber-400 tabular-nums">
                      {formatPrice(subPrice)}
                    </span>
                  </div>
                  {purchaseMode === 'subscribe' && (
                    <div className="mt-2.5 pl-6 space-y-1.5">
                      <p className="text-[11px] text-[#6B6860] dark:text-zinc-400">Auto-deliver every:</p>
                      <select
                        value={subInterval}
                        onChange={(e) => setSubInterval(e.target.value)}
                        aria-label="Subscription frequency"
                        className="w-full px-2.5 py-1.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-[#141413] dark:text-white"
                      >
                        <option>Every 2 weeks</option>
                        <option>Every 1 month</option>
                        <option>Every 2 months</option>
                        <option>Every 3 months</option>
                      </select>
                      <p className="text-[11px] text-[#A16207] dark:text-amber-400">
                        No fees • Cancel anytime in 1 click
                      </p>
                    </div>
                  )}
                </label>
              </div>
            )}

            {/* Main Buy Box Body */}
            <div className="p-5 space-y-4">
              {!product.subscribe_save_eligible && (
                <div className="font-display font-bold text-3xl text-[#141413] dark:text-white tabular-nums">
                  {formatPrice(finalUnitPrice)}
                </div>
              )}

              <div className="space-y-1.5 text-xs">
                {product.is_prime && <PrimeBadge />}
                <p className="text-[#141413]/85 dark:text-zinc-300 leading-relaxed">
                  <strong className="text-[#A16207] dark:text-amber-400">FREE Overnight Delivery</strong>{' '}
                  <strong>{delivery.dateLabel}</strong>. Order within{' '}
                  <span className="text-[#A16207] dark:text-amber-400 font-semibold tabular-nums">
                    {delivery.cutoffCountdown}
                  </span>
                </p>
                <div className="flex items-center gap-1.5 text-[#6B6860] dark:text-zinc-300 font-medium pt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <span>
                    Deliver to {deliveryLocation.city} {deliveryLocation.zip}
                  </span>
                </div>
              </div>

              {/* Stock Status */}
              <div>
                {product.stock > 15 ? (
                  <p className="font-display font-bold text-sm text-emerald-600 dark:text-emerald-400">
                    In Stock — Ships today
                  </p>
                ) : product.stock > 0 ? (
                  <p className="font-display font-bold text-sm text-amber-600 dark:text-amber-400">
                    Only {product.stock} left in stock — order soon.
                  </p>
                ) : (
                  <p className="font-display font-bold text-sm text-red-600">Currently Unavailable</p>
                )}
              </div>

              {/* Pill Quantity Stepper */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#6B6860] dark:text-zinc-400">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#141413]/85 dark:text-zinc-200 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-9 text-center font-display font-bold text-sm text-[#141413] dark:text-white tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= Math.min(10, Math.max(1, product.stock))}
                    onClick={() => setQuantity((q) => Math.min(10, Math.max(1, product.stock), q + 1))}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#141413]/85 dark:text-zinc-200 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Dual Conversion CTAs: Add to Bag (Cobalt) + 1-Click Buy Now (Hairline Pill) */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() =>
                    addToCart({
                      product,
                      quantity,
                      is_subscription: purchaseMode === 'subscribe',
                      subscription_interval: subInterval,
                      selected_variant: variantString,
                      seller_name: activeOffer?.seller_name || product.seller_name,
                      unit_price_override: baseOfferPrice,
                    })
                  }
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-40 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  <span>{purchaseMode === 'subscribe' ? 'Set Up Subscription' : 'Add to Bag'}</span>
                </button>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#A16207] hover:bg-[#854D0E] disabled:opacity-40 text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
                >
                  <Zap className="w-4 h-4 fill-white" aria-hidden="true" />
                  <span>1-Click Buy Now</span>
                </button>
              </div>

              {/* Fulfillment Metadata */}
              <div className="pt-3 border-t border-[#E6E3DC]/70 dark:border-zinc-800 space-y-1.5 text-xs text-[#6B6860] dark:text-zinc-400">
                <div className="flex justify-between">
                  <span>Ships from</span>
                  <strong className="text-[#141413] dark:text-white">ARM Fulfillment Network</strong>
                </div>
                <div className="flex justify-between">
                  <span>Sold by</span>
                  <strong className="text-[#A16207] dark:text-amber-400">
                    {activeOffer?.seller_name || product.seller_name}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Returns</span>
                  <strong className="text-emerald-600 dark:text-emerald-400">FREE 30-day refund</strong>
                </div>
                <div className="flex justify-between">
                  <span>Payment</span>
                  <strong className="text-[#141413] dark:text-white">256-bit Encrypted</strong>
                </div>
              </div>

              {/* Trust Icons */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] text-[#6B6860] dark:text-zinc-400">
                <div className="p-2 rounded-xl bg-[#F7F6F2] dark:bg-zinc-900/60 flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <span>Prime Tracked</span>
                </div>
                <div className="p-2 rounded-xl bg-[#F7F6F2] dark:bg-zinc-900/60 flex flex-col items-center gap-1">
                  <RotateCcw className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <span>Easy Return</span>
                </div>
                <div className="p-2 rounded-xl bg-[#F7F6F2] dark:bg-zinc-900/60 flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>ARM Guarantee</span>
                </div>
              </div>
            </div>
          </div>

          {/* COLLAPSIBLE OTHER SELLERS ON ARM STORE (3P Marketplace Drawer) */}
          {offers.length > 1 && (
            <div className="bg-white dark:bg-[#121216] rounded-2xl border border-[#E6E3DC] dark:border-zinc-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowOtherSellers((s) => !s)}
                aria-expanded={showOtherSellers}
                className="w-full p-4 flex items-center justify-between gap-2 text-left hover:bg-[#F7F6F2] dark:hover:bg-zinc-900/60 transition-colors"
              >
                <span className="font-display font-bold text-xs uppercase tracking-wider text-[#6B6860] dark:text-zinc-300 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <span>Other Sellers ({offers.length})</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6B6860]/80 transition-transform ${showOtherSellers ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {showOtherSellers && (
                <div className="px-4 pb-4 space-y-2 border-t border-[#E6E3DC]/70 dark:border-zinc-800 pt-3">
                  {offers.map((off) => {
                    const isSelected = activeOffer?.id === off.id;
                    return (
                      <div
                        key={off.id}
                        className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'border-[#A16207] bg-[#FEF9EC]/60 dark:bg-amber-500/10'
                            : 'border-[#E6E3DC] dark:border-zinc-800'
                        }`}
                      >
                        <div>
                          <p className="font-display font-bold text-sm text-[#141413] dark:text-white tabular-nums">
                            {formatPrice(off.price)}{' '}
                            <span className="text-[11px] font-normal text-[#6B6860] dark:text-zinc-400">
                              ({off.condition_label})
                            </span>
                          </p>
                          <p className="text-[#6B6860] dark:text-zinc-400">
                            {off.seller_name} ({off.seller_rating}% positive)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveOffer(off);
                            notify(`Switched Buy Box offer to ${off.seller_name}`);
                          }}
                          className={`px-3 py-1.5 rounded-full font-display font-bold text-xs transition-colors ${
                            isSelected
                              ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950'
                              : 'bg-[#F0EEE9] dark:bg-zinc-800 text-[#141413] dark:text-zinc-200 hover:bg-[#A16207] hover:text-white dark:hover:bg-amber-400 dark:hover:text-zinc-950'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* 90-DAY PRICE HISTORY & TARGET DROP ALERT */}
      <PriceHistoryCard product={product} />

      {/* FREQUENTLY BOUGHT TOGETHER BUNDLE BUILDER */}
      {frequentlyBoughtTogether.length > 0 && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-5">
          <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">Frequently Bought Together</h2>
          <div className="flex flex-wrap items-center gap-4">
            {allBundleCandidates.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && <Plus className="w-5 h-5 text-[#6B6860]/80" aria-hidden="true" />}
                <label className="relative flex items-center gap-3 p-3 rounded-2xl border border-[#E6E3DC] dark:border-zinc-800 max-w-xs cursor-pointer hover:border-[#A16207] transition-colors">
                  <input
                    type="checkbox"
                    checked={Boolean(bundleChecked[item.id])}
                    onChange={(e) =>
                      setBundleChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#A16207] shrink-0"
                  />
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                    }}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F0EEE9] dark:bg-zinc-900"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#141413] dark:text-zinc-200 line-clamp-2">
                      {idx === 0 ? <strong>This item: </strong> : null}
                      {item.title}
                    </p>
                    <p className="font-display font-bold text-sm text-[#A16207] dark:text-amber-400 mt-1 tabular-nums">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </label>
              </React.Fragment>
            ))}

            <div className="ml-auto p-4 rounded-2xl bg-[#F7F6F2] dark:bg-zinc-900/60 border border-[#E6E3DC]/70 dark:border-zinc-800 space-y-2.5 min-w-[220px]">
              <p className="text-xs text-[#6B6860] dark:text-zinc-400">
                Total price for <strong>{chosenBundle.length}</strong> selected items:
              </p>
              <p className="font-display font-bold text-2xl text-[#141413] dark:text-white tabular-nums">
                {formatPrice(bundleTotal)}
              </p>
              <button
                type="button"
                disabled={chosenBundle.length === 0}
                onClick={() => addBundleToCart(chosenBundle)}
                className="w-full py-2.5 px-4 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-40 text-white font-display font-bold text-xs transition-colors"
              >
                Add all {chosenBundle.length} to Bag
              </button>
            </div>
          </div>
        </section>
      )}

      {/* COMPARE WITH SIMILAR ITEMS MATRIX */}
      {similarProducts.length > 0 && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-5 overflow-x-auto">
          <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">Compare with Similar Items</h2>
          <table className="w-full min-w-[680px] text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E6E3DC] dark:border-zinc-800">
                <th className="w-40 py-3 pr-3 text-[#6B6860]/80 font-display uppercase text-xs">Feature</th>
                {compareMatrixItems.map((item, idx) => (
                  <th key={item.id} className="py-3 px-3 align-top min-w-[180px]">
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                      }}
                      className="w-24 h-24 rounded-xl object-cover mb-2 bg-[#F0EEE9] dark:bg-zinc-900"
                    />
                    {idx === 0 ? (
                      <span className="inline-block mb-1 px-2 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 text-[10px] font-bold">
                        Viewing Now
                      </span>
                    ) : null}
                    <Link
                      to={`/product/${item.slug}`}
                      className="block font-display font-bold text-xs sm:text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                    >
                      {item.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-[#6B6860] dark:text-zinc-400">Price</td>
                {compareMatrixItems.map((item) => (
                  <td key={item.id} className="py-2.5 px-3 font-display font-bold text-base text-[#A16207] dark:text-amber-400 tabular-nums">
                    {formatPrice(item.price)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-[#6B6860] dark:text-zinc-400">Customer Rating</td>
                {compareMatrixItems.map((item) => (
                  <td key={item.id} className="py-2.5 px-3">
                    <StarRating rating={item.rating} count={item.review_count} size="xs" showValue />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-semibold text-[#6B6860] dark:text-zinc-400">Sold By</td>
                {compareMatrixItems.map((item) => (
                  <td key={item.id} className="py-2.5 px-3 text-[#141413]/85 dark:text-zinc-300">{item.seller_name}</td>
                ))}
              </tr>
              {matrixSpecKeys.map((sk) => (
                <tr key={sk}>
                  <td className="py-2.5 pr-3 font-semibold text-[#6B6860] dark:text-zinc-400">{sk}</td>
                  {compareMatrixItems.map((item) => (
                    <td key={item.id} className="py-2.5 px-3 text-[#6B6860] dark:text-zinc-300">
                      {item.specs?.[sk] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* CUSTOMER QUESTIONS & ANSWERS (Q&A) */}
      <section
        id="qa-section"
        className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display font-bold text-xl flex items-center gap-2 text-[#141413] dark:text-white">
            <MessageSquare className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
            <span>Customer Questions &amp; Answers</span>
          </h2>
          <input
            type="search"
            value={qaSearch}
            onChange={(e) => setQaSearch(e.target.value)}
            placeholder="Search Q&A (warranty, voltage, compatibility...)"
            aria-label="Search customer questions and answers"
            className="w-full sm:w-80 px-4 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
          />
        </div>

        <form onSubmit={handleAskQuestion} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Have a specific question? Ask owners and the official seller..."
            aria-label="Ask a product question"
            className="flex-1 px-4 py-2.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs shrink-0 transition-colors"
          >
            Post Question
          </button>
        </form>

        <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
          {filteredQuestions.map((q) => (
            <div key={q.id} className="py-4 space-y-2.5">
              <p className="font-display font-bold text-sm text-[#141413] dark:text-white">
                <span className="text-[#A16207] dark:text-amber-400 mr-2">Q:</span>
                {q.question}
              </p>
              {q.answers.map((a) => (
                <div key={a.id} className="pl-5 text-sm text-[#141413]/85 dark:text-zinc-300 space-y-1">
                  <p>
                    <strong className="text-emerald-600 dark:text-emerald-400 mr-2">A:</strong>
                    {a.answer}
                  </p>
                  <p className="text-xs text-[#6B6860]/80">
                    By {a.author_name}{' '}
                    {Boolean(a.is_seller) && (
                      <span className="ml-1 px-2 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 font-bold text-[10px]">
                        Official Seller
                      </span>
                    )}
                  </p>
                </div>
              ))}
              {user && (
                <div className="pl-5 pt-1 flex items-center gap-2 max-w-lg">
                  <input
                    type="text"
                    value={answerDrafts[q.id] || ''}
                    onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Add an answer..."
                    aria-label="Write an answer"
                    className="flex-1 px-3.5 py-1.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
                  />
                  <button
                    type="button"
                    onClick={() => handlePostAnswer(q.id)}
                    className="px-3.5 py-1.5 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 hover:bg-[#E6E3DC] dark:hover:bg-zinc-700 text-[#141413] dark:text-zinc-200 text-xs font-bold transition-colors"
                  >
                    Reply
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* VERIFIED CUSTOMER REVIEWS & 5-STAR HISTOGRAM */}
      <section
        id="reviews-section"
        className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Rating Histogram & Write a Review */}
        <div className="lg:col-span-4 space-y-6">
          <div>
            <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">Customer Reviews</h2>
            <div className="flex items-center gap-2.5 mt-2">
              <StarRating rating={product.rating} size="md" />
              <span className="font-display font-bold text-lg text-[#141413] dark:text-white tabular-nums">{product.rating} out of 5</span>
            </div>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400 mt-0.5 tabular-nums">
              {reviews.length} verified global ratings
            </p>
          </div>

          {/* 5-Star Clickable Filter Histogram */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingBreakdown[star] || 0;
              const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
              const active = starFilter === star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStarFilter(active ? null : star)}
                  className={`w-full flex items-center gap-3 text-xs py-1.5 px-2.5 rounded-xl transition-colors ${
                    active ? 'bg-[#FEF9EC] dark:bg-amber-500/15 font-bold' : 'hover:bg-[#F7F6F2] dark:hover:bg-zinc-900'
                  }`}
                >
                  <span className="w-12 text-left text-[#A16207] dark:text-amber-400 font-semibold shrink-0">{star} star</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-[#A16207] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-9 text-right tabular-nums text-[#6B6860] dark:text-zinc-400">{pct}%</span>
                </button>
              );
            })}
            {starFilter && (
              <button
                type="button"
                onClick={() => setStarFilter(null)}
                className="text-xs font-bold text-[#A16207] dark:text-amber-400 hover:underline pt-1"
              >
                Clear {starFilter}-star filter (Show all reviews)
              </button>
            )}
          </div>

          {/* Write a Review Form */}
          <form
            onSubmit={submitReview}
            className="p-4 rounded-2xl bg-[#F7F6F2] dark:bg-zinc-900/60 border border-[#E6E3DC] dark:border-zinc-800 space-y-3"
          >
            <h3 className="font-display font-bold text-sm text-[#141413] dark:text-white">Review this product</h3>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400">Share your thoughts with other ARM Store shoppers</p>

            <div>
              <label htmlFor="rev-rating" className="block text-xs font-semibold text-[#141413]/85 dark:text-zinc-300 mb-1">
                Overall Rating
              </label>
              <select
                id="rev-rating"
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-bold text-[#141413] dark:text-white"
              >
                <option value={5}>5 Stars — Phenomenal</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Solid / Average</option>
                <option value={2}>2 Stars — Below Expectations</option>
                <option value={1}>1 Star — Disappointed</option>
              </select>
            </div>

            <div>
              <label htmlFor="rev-title" className="block text-xs font-semibold text-[#141413]/85 dark:text-zinc-300 mb-1">
                Headline *
              </label>
              <input
                id="rev-title"
                type="text"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="What's most important to know?"
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>

            <div>
              <label htmlFor="rev-body" className="block text-xs font-semibold text-[#141413]/85 dark:text-zinc-300 mb-1">
                Written Review *
              </label>
              <textarea
                id="rev-body"
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="How is build quality, battery life, or daily usability?"
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingRev}
              className="w-full py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
            >
              {submittingRev ? 'Publishing...' : 'Submit Customer Review'}
            </button>
          </form>
        </div>

        {/* Right: AI Review Synthesis + Verified Buyer Feed */}
        <div className="lg:col-span-8 space-y-6">
          {/* AI Review Highlights Summary */}
          <div className="p-4 rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/10 border border-[#F3E1B0] dark:border-amber-500/30/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#A16207] dark:text-amber-300">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Customers Say (AI-Synthesized from Verified Purchases)</span>
            </div>
            <p className="text-xs sm:text-sm text-[#141413]/85 dark:text-zinc-300 leading-relaxed">
              Shoppers consistently highlight the <strong>build craftsmanship</strong>, <strong>speed and responsiveness</strong>, and <strong>reliable overnight ARM Prime packaging</strong>. Over 90% rate value-for-money 5 stars.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['Build Quality', 'Performance', 'Value for Money', 'Fast Delivery', 'Quiet Operation'].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white dark:bg-zinc-900 text-[#A16207] dark:text-amber-300 text-[11px] font-semibold border border-[#F3E1B0] dark:border-amber-500/30"
                >
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Individual Reviews */}
          <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
            {filteredReviews.map((rev) => (
              <article key={rev.id} className="py-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 flex items-center justify-center font-display font-bold text-xs">
                    {rev.author_name[0]}
                  </div>
                  <span className="text-xs font-bold text-[#141413] dark:text-white">{rev.author_name}</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <StarRating rating={rev.rating} size="xs" />
                  <h4 className="font-display font-bold text-sm text-[#141413] dark:text-white">{rev.title}</h4>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#6B6860] dark:text-zinc-400 flex-wrap">
                  <span>Reviewed on {rev.created_at.slice(0, 10)}</span>
                  <span>•</span>
                  <span>Configuration: {rev.variant_label}</span>
                  {Boolean(rev.verified_purchase) && (
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      Verified Purchase
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#141413]/85 dark:text-zinc-300 leading-relaxed">
                  {rev.comment}
                </p>

                <div className="pt-1 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleHelpful(rev.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 text-xs font-semibold text-[#141413]/85 dark:text-zinc-200 transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Helpful ({rev.helpful_count})</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FULLSCREEN GALLERY LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen image gallery for ${product.title}`}
        >
          <div
            className="fixed inset-0 bg-zinc-950/85 backdrop-blur-md"
            onClick={() => setLightboxOpen(false)}
          />
          <div className="relative z-10 w-full max-w-4xl bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="font-editorial font-semibold text-lg text-[#141413] dark:text-white truncate">
                {product.title}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close gallery lightbox"
                className="w-9 h-9 rounded-full hover:bg-[#F0EEE9] dark:hover:bg-zinc-800 flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#F0EEE9] dark:bg-zinc-900 flex items-center justify-center">
              <img
                src={activeImage || product.image}
                alt={product.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                }}
                className="w-full h-full object-contain"
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => {
                      const idx = Math.max(0, galleryImages.indexOf(activeImage || galleryImages[0]));
                      setActiveImage(galleryImages[(idx - 1 + galleryImages.length) % galleryImages.length]);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass-card border border-[#E6E3DC] dark:border-zinc-700 flex items-center justify-center hover:border-[#A16207]"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => {
                      const idx = Math.max(0, galleryImages.indexOf(activeImage || galleryImages[0]));
                      setActiveImage(galleryImages[(idx + 1) % galleryImages.length]);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass-card border border-[#E6E3DC] dark:border-zinc-700 flex items-center justify-center hover:border-[#A16207]"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center justify-center gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    aria-label={`Select gallery image ${i + 1}`}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      (activeImage || product.image) === img
                        ? 'border-[#A16207] ring-2 ring-[#A16207]/25'
                        : 'border-[#E6E3DC] dark:border-zinc-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
