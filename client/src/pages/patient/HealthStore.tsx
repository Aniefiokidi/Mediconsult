import React, { useEffect, useState } from 'react';
import { ShoppingBag, ShoppingCart, Plus, Minus, X } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { storeApi } from '../../services/api';
import { useCartStore } from '../../store/cartStore';
import { toast } from '../../store/toastStore';
import type { Product } from '../../types';
import { formatCurrency } from '../../utils/format';

const CATEGORIES = ['All', 'Supplements', 'Devices', 'Hygiene', 'Medications'];

export const HealthStore: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const { items, addItem, removeItem, updateQuantity, isOpen, toggleCart, total, count } = useCartStore();

  useEffect(() => {
    storeApi.getProducts({ category: category === 'All' ? undefined : category })
      .then((r) => setProducts(r.data.data || []))
      .finally(() => setLoading(false));
  }, [category]);

  const handleAdd = (product: Product) => {
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <PageWrapper
      title="Health Store"
      subtitle="Quality health products delivered to your door"
      actions={
        <Button variant="outline" icon={<ShoppingCart size={14} />} onClick={toggleCart} className="relative">
          Cart
          {count() > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center">
              {count()}
            </span>
          )}
        </Button>
      }
    >
      <div className="flex gap-6">
        {/* Category sidebar */}
        <aside className="hidden md:block w-44 shrink-0">
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-3">Categories</h3>
          <div className="space-y-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === c ? 'bg-accent text-white' : 'text-text-secondary hover:bg-bg-secondary'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          {/* Mobile category pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 md:hidden">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  category === c ? 'bg-accent text-white' : 'bg-bg-secondary text-text-secondary'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <EmptyState icon={<ShoppingBag size={28} />} title="No products found" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="card p-4 flex flex-col">
                  <div className="bg-bg-secondary rounded-lg h-40 flex items-center justify-center mb-3">
                    <ShoppingBag size={40} className="text-text-muted opacity-30" />
                  </div>
                  <Badge variant="neutral" className="self-start mb-2">{p.category}</Badge>
                  <h3 className="font-medium text-text-primary text-sm mb-1">{p.name}</h3>
                  <p className="text-xs text-text-muted line-clamp-2 flex-1">{p.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-text-primary">{formatCurrency(p.price)}</span>
                    <Button size="sm" icon={<Plus size={13} />} onClick={() => handleAdd(p)}>
                      Add
                    </Button>
                  </div>
                  {p.stock <= 5 && p.stock > 0 && (
                    <p className="text-xs text-amber-600 mt-2">Only {p.stock} left</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/30" onClick={toggleCart} />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-bg-card shadow-lg flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-serif">Your Cart ({count()})</h3>
              <button onClick={toggleCart} className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-muted">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-12 text-text-muted text-sm">Your cart is empty</div>
              ) : (
                items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-bg-secondary rounded-lg flex items-center justify-center shrink-0">
                      <ShoppingBag size={18} className="text-text-muted" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{product.name}</p>
                      <p className="text-xs text-text-muted">{formatCurrency(product.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="w-6 h-6 rounded border border-border flex items-center justify-center text-text-muted hover:border-accent hover:text-accent"
                      >
                        <Minus size={10} />
                      </button>
                      <span className="text-sm w-5 text-center">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        className="w-6 h-6 rounded border border-border flex items-center justify-center text-text-muted hover:border-accent hover:text-accent"
                      >
                        <Plus size={10} />
                      </button>
                      <button onClick={() => removeItem(product.id)} className="p-1 text-text-muted hover:text-red-500">
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-border">
                <div className="flex justify-between text-sm font-medium mb-4">
                  <span className="text-text-secondary">Total</span>
                  <span className="text-text-primary text-lg">{formatCurrency(total())}</span>
                </div>
                <Button className="w-full" size="lg">Checkout</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </PageWrapper>
  );
};
