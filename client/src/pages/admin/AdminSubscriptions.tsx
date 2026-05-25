import React, { useEffect, useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { adminApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { SubscriptionPlan } from '../../types';
import { formatCurrency } from '../../utils/format';
import { AxiosError } from 'axios';

export const AdminSubscriptions: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', interval: 'monthly', features: '', stripePriceId: '' });
  const [saving, setSaving] = useState(false);

  const fetchPlans = () => {
    adminApi.getSubscriptionPlans()
      .then((r) => setPlans(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPlans(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    try {
      await adminApi.createSubscriptionPlan({
        name: form.name,
        price: Number(form.price),
        interval: form.interval,
        features: form.features.split('\n').map((f) => f.trim()).filter(Boolean),
        stripePriceId: form.stripePriceId,
      });
      toast.success('Plan created');
      setShowModal(false);
      fetchPlans();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageWrapper
      title="Subscription Plans"
      subtitle="Manage platform subscription tiers"
      actions={<Button icon={<Plus size={14} />} onClick={() => setShowModal(true)}>New Plan</Button>}
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="card h-64 skeleton" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.id} className="card p-6">
              <h3 className="text-xl font-serif text-text-primary">{plan.name}</h3>
              <div className="mt-2 mb-5">
                <span className="text-2xl font-bold">{plan.price === 0 ? 'Free' : formatCurrency(plan.price)}</span>
                {plan.price > 0 && <span className="text-text-muted text-sm">/{plan.interval}</span>}
              </div>
              <ul className="space-y-2">
                {(plan.features as string[]).map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                    <Check size={13} className="text-accent shrink-0" />{f}
                  </li>
                ))}
              </ul>
              {plan.stripePriceId && (
                <p className="mt-4 text-xs text-text-muted font-mono">Stripe: {plan.stripePriceId}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create Subscription Plan"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>Create Plan</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Plan name" placeholder="e.g. Premium" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price (₦)" type="number" step="1" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            <div>
              <label className="text-sm font-medium text-text-primary block mb-1.5">Interval</label>
              <select value={form.interval} onChange={(e) => setForm((f) => ({ ...f, interval: e.target.value }))} className="input-base">
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary block mb-1.5">Features (one per line)</label>
            <textarea value={form.features} onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))} className="input-base min-h-[120px]" placeholder="5 consultations/month&#10;Audio & Video modes&#10;Priority booking" />
          </div>
          <Input label="Stripe Price ID" placeholder="price_..." value={form.stripePriceId} onChange={(e) => setForm((f) => ({ ...f, stripePriceId: e.target.value }))} />
        </div>
      </Modal>
    </PageWrapper>
  );
};
