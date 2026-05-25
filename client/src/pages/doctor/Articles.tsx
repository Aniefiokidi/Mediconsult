import React, { useEffect, useState } from 'react';
import { PenTool, Plus } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { blogApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { HealthArticle } from '../../types';
import { formatDate } from '../../utils/format';
import { AxiosError } from 'axios';

const CATEGORIES = ['Cardiology', 'Nutrition', 'Mental Health', 'Diabetes', 'Orthopedics', 'Dermatology', 'General'];

export const DoctorArticles: React.FC = () => {
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', content: '', excerpt: '', category: CATEGORIES[0], tags: '',
  });

  const fetchArticles = () => {
    blogApi.getMyArticles()
      .then((r) => setArticles(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchArticles(); }, []);

  const handleSubmit = async () => {
    if (!form.title || !form.content || !form.excerpt) {
      toast.error('Title, content, and excerpt are required');
      return;
    }
    setSaving(true);
    try {
      await blogApi.createArticle({
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      toast.success('Article submitted for review');
      setShowModal(false);
      setForm({ title: '', content: '', excerpt: '', category: CATEGORIES[0], tags: '' });
      fetchArticles();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to submit');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageWrapper
      title="Write Article"
      subtitle="Share medical knowledge with your patients"
      actions={<Button icon={<Plus size={14} />} onClick={() => setShowModal(true)}>New Article</Button>}
    >
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card p-5 h-20 skeleton" />)}
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          icon={<PenTool size={28} />}
          title="No articles yet"
          description="Write health articles to educate your patients. Articles are reviewed by admins before publishing."
          action={{ label: 'Write your first article', onClick: () => setShowModal(true) }}
        />
      ) : (
        <div className="space-y-3">
          {articles.map((a) => (
            <div key={a.id} className="card p-5 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-text-primary truncate">{a.title}</h3>
                <p className="text-sm text-text-muted mt-0.5">{a.category} Â· {formatDate(a.createdAt)}</p>
                <p className="text-xs text-text-secondary mt-1 line-clamp-1">{a.excerpt}</p>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Write New Article"
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={saving}>Submit for Review</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Title"
            placeholder="Article title..."
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
          <Input
            label="Excerpt"
            placeholder="Brief summary (1-2 sentences)"
            value={form.excerpt}
            onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            />
            <Input
              label="Tags (comma-separated)"
              placeholder="e.g. blood pressure, hypertension"
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary block mb-1.5">Content <span className="text-red-500">*</span></label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Write your article content here..."
              className="input-base min-h-[280px] font-sans"
            />
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};
