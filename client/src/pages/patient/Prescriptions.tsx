import React, { useEffect, useState } from 'react';
import { FileText, Bell, Download } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { patientApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Prescription, Medication } from '../../types';
import { formatDate } from '../../utils/format';
import { AxiosError } from 'axios';

export const PatientPrescriptions: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [reminderModal, setReminderModal] = useState<{ med: string } | null>(null);
  const [refillDate, setRefillDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    patientApi.getPrescriptions()
      .then((r) => setPrescriptions(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleSetReminder = async () => {
    if (!refillDate || !reminderModal) return;
    setSaving(true);
    try {
      await patientApi.createReminder({
        medicationName: reminderModal.med,
        refillDate,
      });
      toast.success('Refill reminder set');
      setReminderModal(null);
      setRefillDate('');
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to set reminder');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageWrapper title="Prescriptions" subtitle="Your medication records">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={<FileText size={28} />}
          title="No prescriptions yet"
          description="Your prescriptions from consultations will appear here."
        />
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-serif text-text-primary">
                    Dr. {p.doctor?.firstName} {p.doctor?.lastName}
                  </h3>
                  <p className="text-sm text-text-muted mt-0.5">{formatDate(p.createdAt)}</p>
                </div>
                <Button variant="outline" size="sm" icon={<Download size={13} />}>
                  Download PDF
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {(p.medications as Medication[]).map((med, i) => (
                  <div key={i} className="bg-bg-secondary rounded-lg p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-text-primary">{med.name}</p>
                        <p className="text-xs text-text-secondary mt-0.5">{med.dosage} Â· {med.frequency}</p>
                        <p className="text-xs text-text-muted">{med.duration}</p>
                        {med.notes && <p className="text-xs text-text-muted mt-1 italic">{med.notes}</p>}
                      </div>
                      <button
                        onClick={() => setReminderModal({ med: med.name })}
                        className="p-1.5 rounded-lg hover:bg-accent-light text-text-muted hover:text-accent transition-colors shrink-0"
                        title="Set refill reminder"
                      >
                        <Bell size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {p.instructions && (
                <div className="bg-accent-light rounded-lg px-4 py-3">
                  <p className="text-xs font-medium text-accent mb-0.5">Instructions</p>
                  <p className="text-sm text-text-secondary">{p.instructions}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!reminderModal}
        onClose={() => setReminderModal(null)}
        title="Set Refill Reminder"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setReminderModal(null)}>Cancel</Button>
            <Button onClick={handleSetReminder} loading={saving}>Set Reminder</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            Set a reminder for <strong>{reminderModal?.med}</strong>
          </p>
          <Input
            label="Refill date"
            type="date"
            value={refillDate}
            onChange={(e) => setRefillDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            required
          />
        </div>
      </Modal>
    </PageWrapper>
  );
};
