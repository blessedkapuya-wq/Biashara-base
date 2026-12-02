import { ShoppingBag } from 'lucide-react';
import { StoreView } from '../types/store';

interface StoreTopBarProps {
  activeView: StoreView;
  onSelectView: (view: StoreView) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: StoreView; label: string }[] = [
  { id: 'storefront', label: 'Products' },
  { id: 'sandboxes', label: 'Live Previews' },
  { id: 'licenses', label: 'How Access Works' },
];

export function StoreTopBar({
  activeView,
  onSelectView,
  cartCount,
  onOpenCart,
}: StoreTopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1F2937] bg-[#0A0D12]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        <button
          type="button"
          onClick={() => onSelectView('storefront')}
          className="font-display text-lg font-semibold tracking-tight text-[#EDF2F7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
        >
          BiasharaBase
        </button>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] ${
                  isActive ? 'text-[#EDF2F7]' : 'text-[#8B97A8] hover:text-[#EDF2F7]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#E5A93C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2 text-xs font-medium text-[#0A0D12] transition-colors duration-150 hover:bg-[#F3C15A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C]"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Bag (${cartCount})` : 'Open Bag'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center justify-between gap-2 overflow-x-auto border-t border-[#1F2937] px-4 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#171E29] text-[#E5A93C]'
                  : 'text-[#8B97A8] hover:text-[#EDF2F7]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
