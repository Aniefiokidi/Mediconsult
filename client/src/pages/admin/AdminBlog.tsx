import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, BookOpen } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { EmptyState } from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { Pagination } from '../../components/ui/Pagination';
import { adminApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { HealthArticle } from '../../types';
import { formatDate } from '../../utils/format';

export const AdminBlog: React.FC = () => {
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getArticles({ status: status || undefined, page, limit: 20 });
      setArticles(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchArticles(); }, [status, page]);

  const handlePublish = async (id: string, publish: boolean) => {
    try {
      await adminApi.publishArticle(id, publish);
      toast.success(publish ? 'Article published' : 'Article rejected');
      fetchArticles();
    } catch { toast.error('Action failed'); }
  };

  return (
    <PageWrapper title="Health Blog" subtitle="Manage and moderate health articles">
      <div className="mb-4">
        <Select
          options={[
            { value: '', label: 'All statuses' },
            { value: 'draft', label: 'Draft' },
            { value: 'submitted', label: 'Submitted (pending review)' },
            { value: 'published', label: 'Published' },
            { value: 'rejected', label: 'Rejected' },
          ]}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-64"
        />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5"><TableSkeleton rows={8} cols={5} /></div>
        ) : articles.length === 0 ? (
          <EmptyState icon={<BookOpen size={28} />} title="No articles found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-left">
                  {['Title', 'Author', 'Category', 'Date', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {articles.map((a, i) => (
                  <tr key={a.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-text-primary line-clamp-1 max-w-xs">{a.title}</p>
                    </td>
                    <td className="px-5 py-4 text-text-muted">{a.authorName}</td>
                    <td className="px-5 py-4 text-text-muted">{a.category}</td>
                    <td className="px-5 py-4 text-text-muted whitespace-nowrap">{formatDate(a.createdAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {a.status === 'submitted' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<CheckCircle size={12} />}
                              className="text-green-600 hover:bg-green-50"
                              onClick={() => handlePublish(a.id, true)}
                            >
                              Publish
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<XCircle size={12} />}
                              className="text-red-500 hover:bg-red-50"
                              onClick={() => handlePublish(a.id, false)}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {a.status === 'published' && (
                          <Button size="sm" variant="danger" onClick={() => handlePublish(a.id, false)}>Unpublish</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </PageWrapper>
  );
};
