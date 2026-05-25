import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorApi } from '../../services/api';
import type { Prescription, Medication } from '../../types';
import { formatDate } from '../../utils/format';

export const DoctorPrescriptions: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorApi.getMyPrescriptions()
      .then((r) => setPrescriptions(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageWrapper title="Prescriptions" subtitle="All prescriptions you've issued">
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-32 skeleton" />)}
        </div>
      ) : prescriptions.length === 0 ? (
        <EmptyState icon={<FileText size={28} />} title="No prescriptions yet" description="Create prescriptions after completing consultations." />
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium text-text-primary">{p.patient?.firstName} {p.patient?.lastName}</p>
                  <p className="text-sm text-text-muted">{formatDate(p.createdAt)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(p.medications as Medication[]).map((med, i) => (
                  <div key={i} className="bg-bg-secondary rounded-lg p-3 text-xs">
                    <p className="font-medium text-text-primary">{med.name}</p>
                    <p className="text-text-muted">{med.dosage} Â· {med.frequency}</p>
                    <p className="text-text-muted">{med.duration}</p>
                  </div>
                ))}
              </div>
              {p.instructions && (
                <p className="mt-3 text-xs text-text-secondary italic">{p.instructions}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </PageWrapper>
  );
};
