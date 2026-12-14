import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ShieldCheck, Truck, RotateCcw, Headphones } from 'lucide-react';
import { ArmLogo } from './Logo';

export function Footer() {
  return (
    <footer className="mt-20 bg-[#111110] text-zinc-400 border-t border-zinc-800/80">
      {/* Architectural Trust Pillars */}
      <div className="border-b border-zinc-800/80 bg-[#171715]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-heading font-semibold text-white text-sm">ARM+ Overnight</p>
              <p className="mt-0.5 text-zinc-400">Free next-morning doorstep &amp; ARM Locker dispatch.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-heading font-semibold text-white text-sm">A-to-Z Protection</p>
              <p className="mt-0.5 text-zinc-400">Encrypted checkout &amp; verified seller authenticity guarantee.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-heading font-semibold text-white text-sm">30-Day Instant Refunds</p>
              <p className="mt-0.5 text-zinc-400">1-click self-service returns credited to your ARM Wallet.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Headphones className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-heading font-semibold text-white text-sm">ARM Assist AI</p>
              <p className="mt-0.5 text-zinc-400">24/7 product comparisons, price tracking &amp; spec guidance.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Store Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="font-heading font-semibold text-white text-sm mb-3">Shop</h3>
          <ul className="space-y-2 text-xs">
            <li><Link to="/catalog" className="hover:text-amber-300 transition-colors">All Products</Link></li>
            <li><Link to="/catalog?dealsOnly=true" className="hover:text-amber-300 transition-colors">Flash Drops</Link></li>
            <li><Link to="/catalog?armChoice=true" className="hover:text-amber-300 transition-colors">Editors&apos; Picks</Link></li>
            <li><Link to="/catalog?bestSellers=true" className="hover:text-amber-300 transition-colors">Most Coveted</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-white text-sm mb-3">Sell &amp; Partner</h3>
          <ul className="space-y-2 text-xs">
            <li><Link to="/seller-central" className="hover:text-amber-200 text-amber-400 font-semibold transition-colors">ARM Seller Central</Link></li>
            <li><Link to="/seller-central" className="hover:text-amber-300 transition-colors">Fulfillment by ARM</Link></li>
            <li><Link to="/seller-central" className="hover:text-amber-300 transition-colors">Flash Drop Campaigns</Link></li>
            <li><Link to="/seller-central" className="hover:text-amber-300 transition-colors">Department Analytics</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-white text-sm mb-3">Loyalty &amp; Wallet</h3>
          <ul className="space-y-2 text-xs">
            <li><Link to="/account?tab=wallet" className="hover:text-amber-300 transition-colors">ARM Wallet &amp; Gift Cards</Link></li>
            <li><Link to="/account?tab=prime" className="hover:text-amber-300 transition-colors">ARM+ Prime Membership</Link></li>
            <li><Link to="/account?tab=subscriptions" className="hover:text-amber-300 transition-colors">Subscribe &amp; Save</Link></li>
            <li><Link to="/account?tab=alerts" className="hover:text-amber-300 transition-colors">Price Drop Alerts</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-white text-sm mb-3">Support</h3>
          <ul className="space-y-2 text-xs">
            <li><Link to="/orders" className="hover:text-amber-300 transition-colors">Order Tracking</Link></li>
            <li><Link to="/orders" className="hover:text-amber-300 transition-colors">Returns &amp; Tax Invoices</Link></li>
            <li><Link to="/account?tab=wishlists" className="hover:text-amber-300 transition-colors">Wishlists</Link></li>
            <li><Link to="/account?tab=addresses" className="hover:text-amber-300 transition-colors">Addresses &amp; ARM Lockers</Link></li>
          </ul>
        </div>
      </div>

      {/* Atelier Bottom Bar */}
      <div className="border-t border-zinc-800/80 py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ArmLogo variant="dark" />
            <p className="text-xs text-zinc-500">
              &copy; {new Date().getFullYear()} ARM Store. All rights reserved.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-zinc-700 hover:border-amber-400 text-xs font-medium text-zinc-300 hover:text-amber-300 transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
