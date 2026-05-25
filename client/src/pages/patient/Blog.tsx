import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Tabs } from '../../components/ui/Tabs';
import { blogApi } from '../../services/api';
import type { HealthArticle } from '../../types';
import { formatDate, readTime } from '../../utils/format';

const CATEGORIES = ['All', 'Cardiology', 'Nutrition', 'Mental Health', 'Diabetes', 'Orthopedics', 'Dermatology'];

export const PatientBlog: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    setLoading(true);
    blogApi.getArticles({ category: category === 'All' ? undefined : category, limit: 20 })
      .then((r) => setArticles(r.data.data || []))
      .finally(() => setLoading(false));
  }, [category]);

  const tabs = CATEGORIES.map((c) => ({ id: c, label: c }));

  return (
    <PageWrapper title="Health Blog" subtitle="Evidence-based health articles from our doctors">
      <div className="border-b border-border mb-6 overflow-x-auto">
        <Tabs tabs={tabs} activeTab={category} onChange={setCategory} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="h-40 skeleton" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-24 skeleton" />
                <div className="h-5 skeleton" />
                <div className="h-3 skeleton" />
                <div className="h-3 w-3/4 skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <EmptyState icon={<BookOpen size={28} />} title="No articles yet" description="Check back soon for new health content." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {articles.map((article) => (
            <div
              key={article.id}
              onClick={() => navigate(`/patient/blog/${article.slug}`)}
              className="card overflow-hidden cursor-pointer hover:border-accent transition-colors group"
            >
              <div className="h-44 bg-gradient-to-br from-accent-light to-bg-secondary flex items-center justify-center">
                {article.coverImage ? (
                  <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen size={36} className="text-accent opacity-40" />
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="accent">{article.category}</Badge>
                  <span className="text-xs text-text-muted flex items-center gap-1">
                    <Clock size={11} />{readTime(article.content)} min read
                  </span>
                </div>
                <h3 className="font-serif text-text-primary line-clamp-2 mb-2 group-hover:text-accent transition-colors">
                  {article.title}
                </h3>
                <p className="text-sm text-text-muted line-clamp-2">{article.excerpt}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-text-muted">{article.authorName}</p>
                  <p className="text-xs text-text-muted">{formatDate(article.createdAt)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageWrapper>
  );
};
