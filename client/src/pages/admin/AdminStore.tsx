import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ShoppingBag } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Tabs } from '../../components/ui/Tabs';
import { adminApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Product, Order } from '../../types';
import { formatDate, formatCurrency } from '../../utils/format';
import { AxiosError } from 'axios';

const CATEGORIES = ['Supplements', 'Devices', 'Hygiene', 'Medications'];

export const AdminStore: React.FC = () => {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', category: CATEGORIES[0] });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [p, o] = await Promise.all([adminApi.getProducts(), adminApi.getOrders()]);
      setProducts(p.data.data || []);
      setOrders(o.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    try {
      await adminApi.createProduct({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category,
        images: [],
      });
      toast.success('Product created');
      setShowModal(false);
      setForm({ name: '', description: '', price: '', stock: '', category: CATEGORIES[0] });
      fetchData();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.deleteProduct(id);
      toast.success('Product removed');
      fetchData();
    } catch { toast.error('Failed to delete'); }
  };

  const handleOrderStatus = async (id: string, status: string) => {
    try {
      await adminApi.updateOrderStatus(id, status);
      toast.success('Order updated');
      fetchData();
    } catch { toast.error('Failed'); }
  };

  return (
    <PageWrapper
      title="Health Store"
      subtitle="Manage products and orders"
      actions={tab === 'products' ? <Button icon={<Plus size={14} />} onClick={() => setShowModal(true)}>Add Product</Button> : undefined}
    >
      <div className="border-b border-border mb-5">
        <Tabs
          tabs={[{ id: 'products', label: 'Products', count: products.length }, { id: 'orders', label: 'Orders', count: orders.length }]}
          activeTab={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'products' && (
        loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-48 skeleton" />)}
          </div>
        ) : products.length === 0 ? (
          <EmptyState icon={<ShoppingBag size={28} />} title="No products" action={{ label: 'Add Product', onClick: () => setShowModal(true) }} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="card p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-text-primary">{p.name}</p>
                    <p className="text-xs text-text-muted">{p.category}</p>
                  </div>
                  <div className="flex gap-1">
                    <button className="p-1.5 rounded hover:bg-bg-secondary text-text-muted"><Pencil size={12} /></button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded hover:bg-red-50 text-text-muted hover:text-red-500"><Trash2 size={12} /></button>
                  </div>
                </div>
                <p className="text-xs text-text-secondary line-clamp-2 mb-3">{p.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold">{formatCurrency(p.price)}</span>
                  <span className="text-text-muted">Stock: {p.stock}</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'orders' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-left">
                  {['Order ID', 'Patient', 'Total', 'Date', 'Status', 'Update'].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o, i) => (
                  <tr key={o.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-4 font-mono text-xs text-text-muted">{o.id.slice(-8)}</td>
                    <td className="px-5 py-4">{(o as any).patient?.firstName} {(o as any).patient?.lastName}</td>
                    <td className="px-5 py-4 font-medium">{formatCurrency(o.total)}</td>
                    <td className="px-5 py-4 text-text-muted">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-4">
                      <Select
                        options={['pending', 'processing', 'shipped', 'delivered'].map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                        className="w-36"
                      />
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-text-muted">No orders yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Product"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>Create Product</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Product name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <div>
            <label className="text-sm font-medium text-text-primary block mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-base min-h-[80px]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price (₦)" type="number" step="1" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} required />
            <Input label="Stock" type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} />
          </div>
          <Select
            label="Category"
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          />
        </div>
      </Modal>
    </PageWrapper>
  );
};
