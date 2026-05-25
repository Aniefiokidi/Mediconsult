import React, { useEffect, useState } from 'react';
import { Check, Zap } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { adminApi } from '../../services/api';
import type { SubscriptionPlan } from '../../types';
import { formatCurrency } from '../../utils/format';

export const PatientSubscription: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPlan] = useState<string>('plan-free');

  useEffect(() => {
    adminApi.getSubscriptionPlans()
      .then((r) => setPlans(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const planOrder = ['plan-free', 'plan-basic', 'plan-premium'];

  return (
    <PageWrapper title="Subscription Plans" subtitle="Choose the plan that's right for you">
      <div className="max-w-4xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-80 skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans
              .sort((a, b) => planOrder.indexOf(a.id) - planOrder.indexOf(b.id))
              .map((plan) => {
                const isCurrent = plan.id === currentPlan;
                const isPremium = plan.name === 'Premium';
                return (
                  <div
                    key={plan.id}
                    className={`card p-6 flex flex-col relative ${isPremium ? 'border-accent ring-2 ring-accent/20' : ''} ${isCurrent ? 'bg-accent-light' : ''}`}
                  >
                    {isPremium && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge variant="accent" className="flex items-center gap-1">
                          <Zap size={10} /> Most Popular
                        </Badge>
                      </div>
                    )}
                    {isCurrent && (
                      <div className="absolute top-4 right-4">
                        <Badge variant="success">Current</Badge>
                      </div>
                    )}

                    <h3 className="text-xl font-serif text-text-primary">{plan.name}</h3>
                    <div className="mt-3 mb-6">
                      <span className="text-3xl font-bold text-text-primary">{plan.price === 0 ? 'Free' : formatCurrency(plan.price)}</span>
                      {plan.price > 0 && <span className="text-text-muted text-sm">/{plan.interval}</span>}
                    </div>

                    <ul className="space-y-3 flex-1">
                      {(plan.features as string[]).map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-text-secondary">
                          <Check size={14} className="text-accent mt-0.5 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="mt-6 w-full"
                      variant={isCurrent ? 'secondary' : isPremium ? 'primary' : 'outline'}
                      disabled={isCurrent}
                    >
                      {isCurrent ? 'Current plan' : `Upgrade to ${plan.name}`}
                    </Button>
                  </div>
                );
              })}
          </div>
        )}

        <div className="mt-10 card p-6">
          <h3 className="font-serif text-text-primary mb-3">Subscription FAQ</h3>
          <div className="space-y-4 text-sm text-text-secondary">
            <div>
              <p className="font-medium text-text-primary">Can I cancel anytime?</p>
              <p className="mt-1">Yes, you can cancel your subscription at any time. You'll retain access until the end of your billing period.</p>
            </div>
            <div>
              <p className="font-medium text-text-primary">Are consultations included?</p>
              <p className="mt-1">Yes, Basic and Premium plans include a set number of consultations per month. Additional consultations are charged at the standard rate.</p>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
