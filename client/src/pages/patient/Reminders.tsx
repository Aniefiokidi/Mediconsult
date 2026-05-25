import React, { useEffect, useState } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { patientApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { RefillReminder } from '../../types';
import { formatDate, getDaysUntil } from '../../utils/format';
import { AxiosError } from 'axios';

export const PatientReminders: React.FC = () => {
  const [reminders, setReminders] = useState<RefillReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ medicationName: '', refillDate: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const fetchReminders = async () => {
    setLoading(true);
    try {
      const res = await patientApi.getReminders();
      setReminders(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReminders(); }, []);

  const handleCreate = async () => {
    if (!form.medicationName || !form.refillDate) {
      toast.error('Medication name and date are required');
      return;
    }
    setSaving(true);
    try {
      await patientApi.createReminder(form);
      toast.success('Reminder created');
      setShowModal(false);
      setForm({ medicationName: '', refillDate: '', notes: '' });
      fetchReminders();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to create reminder');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await patientApi.updateReminder(id, { isActive: !isActive });
      fetchReminders();
    } catch {
      toast.error('Failed to update reminder');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await patientApi.deleteReminder(id);
      toast.success('Reminder deleted');
      fetchReminders();
    } catch {
      toast.error('Failed to delete reminder');
    }
  };

  return (
    <PageWrapper
      title="Refill Reminders"
      subtitle="Never miss a medication refill"
      actions={<Button icon={<Plus size={14} />} onClick={() => setShowModal(true)}>Add Reminder</Button>}
    >
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 h-20 skeleton" />
          ))}
        </div>
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={<Bell size={28} />}
          title="No reminders set"
          description="Add a reminder to get email alerts 3 days before your medication refill date."
          action={{ label: 'Add Reminder', onClick: () => setShowModal(true) }}
        />
      ) : (
        <div className="space-y-3">
          {reminders.map((r) => {
            const daysLeft = getDaysUntil(r.refillDate);
            return (
              <div key={r.id} className={`card p-5 flex items-center justify-between ${!r.isActive ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    daysLeft <= 3 && daysLeft >= 0 ? 'bg-red-50 text-red-500' :
                    daysLeft <= 7 ? 'bg-amber-50 text-amber-500' :
                    'bg-accent-light text-accent'
                  }`}>
                    <Bell size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-text-primary">{r.medicationName}</p>
                    <p className="text-sm text-text-muted">Refill on {formatDate(r.refillDate)}</p>
                    {r.notes && <p className="text-xs text-text-muted mt-0.5 italic">{r.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {r.isActive && (
                    <Badge variant={daysLeft <= 3 && daysLeft >= 0 ? 'error' : daysLeft <= 7 ? 'warning' : 'info'}>
                      {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Today' : `${daysLeft} days`}
                    </Badge>
                  )}
                  <button
                    onClick={() => handleToggle(r.id, r.isActive)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${r.isActive ? 'bg-accent' : 'bg-border'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${r.isActive ? 'translate-x-5' : ''}`} />
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-text-muted hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Refill Reminder"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>Add Reminder</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Medication name"
            placeholder="e.g. Lisinopril 10mg"
            value={form.medicationName}
            onChange={(e) => setForm((f) => ({ ...f, medicationName: e.target.value }))}
            required
          />
          <Input
            label="Refill date"
            type="date"
            value={form.refillDate}
            onChange={(e) => setForm((f) => ({ ...f, refillDate: e.target.value }))}
            min={new Date().toISOString().split('T')[0]}
            required
          />
          <Input
            label="Notes"
            placeholder="Any additional notes..."
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        </div>
      </Modal>
    </PageWrapper>
  );
};
