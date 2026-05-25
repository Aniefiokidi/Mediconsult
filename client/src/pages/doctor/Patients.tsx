import React, { useEffect, useState } from 'react';
import { Users, ChevronRight } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { doctorApi } from '../../services/api';
import type { Patient, Booking, Prescription } from '../../types';
import { formatDate, formatDateTime } from '../../utils/format';
import { StatusBadge } from '../../components/ui/Badge';

export const DoctorPatients: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [history, setHistory] = useState<{ bookings: Booking[]; prescriptions: Prescription[] } | null>(null);

  useEffect(() => {
    doctorApi.getMyPatients()
      .then((r) => setPatients(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const viewHistory = async (patient: Patient) => {
    setSelected(patient);
    setHistory(null);
    try {
      const res = await doctorApi.getPatientHistory(patient.id);
      setHistory(res.data.data);
    } catch {}
  };

  return (
    <PageWrapper title="Patient History" subtitle="All patients you've consulted">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-20 skeleton" />)}
        </div>
      ) : patients.length === 0 ? (
        <EmptyState icon={<Users size={28} />} title="No patients yet" description="Patients who've completed consultations with you appear here." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {patients.map((p) => (
            <button
              key={p.id}
              onClick={() => viewHistory(p)}
              className="card p-4 flex items-center gap-3 text-left hover:border-accent transition-colors group"
            >
              <Avatar name={`${p.firstName} ${p.lastName}`} size="md" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary">{p.firstName} {p.lastName}</p>
                <p className="text-xs text-text-muted">{p.gender} Â· {formatDate(p.dateOfBirth)}</p>
                <p className="text-xs text-text-muted">{p.phone}</p>
              </div>
              <ChevronRight size={14} className="text-text-muted group-hover:text-accent transition-colors" />
            </button>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.firstName} ${selected.lastName}` : ''}
        size="lg"
      >
        {!history ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="bg-bg-secondary rounded-lg p-4">
              <h4 className="text-sm font-medium text-text-muted mb-2">Patient Info</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-text-muted">Gender:</span><span>{selected?.gender}</span>
                <span className="text-text-muted">DOB:</span><span>{selected && formatDate(selected.dateOfBirth)}</span>
                <span className="text-text-muted">Phone:</span><span>{selected?.phone}</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-text-primary mb-2">Consultation History ({history.bookings.length})</h4>
              <div className="space-y-2">
                {history.bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-3 bg-bg-secondary rounded-lg text-sm">
                    <span className="text-text-secondary">{formatDateTime(b.scheduledAt)}</span>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
                {history.bookings.length === 0 && <p className="text-sm text-text-muted">No bookings</p>}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-text-primary mb-2">Prescriptions ({history.prescriptions.length})</h4>
              <div className="space-y-2">
                {history.prescriptions.map((p) => (
                  <div key={p.id} className="p-3 bg-bg-secondary rounded-lg text-sm">
                    <p className="text-text-muted">{formatDate(p.createdAt)}</p>
                    <p className="text-text-secondary">{(p.medications as unknown[]).length} medication(s)</p>
                  </div>
                ))}
                {history.prescriptions.length === 0 && <p className="text-sm text-text-muted">No prescriptions</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
};
