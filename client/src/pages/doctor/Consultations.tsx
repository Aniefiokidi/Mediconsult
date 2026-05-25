import React, { useEffect, useState, useRef } from 'react';
import { CheckCircle, MessageCircle, FileText } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Tabs } from '../../components/ui/Tabs';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Booking, Medication } from '../../types';
import { formatDateTime, formatCurrency, getModeIcon } from '../../utils/format';
import { AxiosError } from 'axios';

const EMPTY_MED: Medication = { name: '', dosage: '', frequency: '', duration: '', notes: '' };

export const DoctorConsultations: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [noteModal, setNoteModal] = useState<Booking | null>(null);
  const [prescModal, setPrescModal] = useState<Booking | null>(null);
  const [noteContent, setNoteContent] = useState('');
  const [medications, setMedications] = useState<Medication[]>([{ ...EMPTY_MED }]);
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    doctorApi.getMyBookings({ limit: 100 }).then((r) => {
      setBookings(r.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const autoSave = (content: string, bookingId: string) => {
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      try {
        await doctorApi.createNote({ bookingId, content });
      } catch {}
    }, 3000);
  };

  const handleNoteChange = (content: string) => {
    setNoteContent(content);
    if (noteModal) autoSave(content, noteModal.id);
  };

  const handleSaveNote = async () => {
    if (!noteModal) return;
    setSaving(true);
    try {
      await doctorApi.createNote({ bookingId: noteModal.id, content: noteContent });
      toast.success('Note saved');
      setNoteModal(null);
    } catch {
      toast.error('Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePrescription = async () => {
    if (!prescModal) return;
    const validMeds = medications.filter((m) => m.name.trim());
    if (validMeds.length === 0) { toast.error('Add at least one medication'); return; }
    setSaving(true);
    try {
      await doctorApi.createPrescription({
        bookingId: prescModal.id,
        patientId: prescModal.patientId,
        medications: validMeds,
        instructions,
      });
      toast.success('Prescription created & consultation marked complete');
      setPrescModal(null);
      setMedications([{ ...EMPTY_MED }]);
      setInstructions('');
      doctorApi.getMyBookings({ limit: 100 }).then((r) => setBookings(r.data.data || []));
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to create prescription');
    } finally {
      setSaving(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (tab === 'upcoming') return ['PENDING', 'ACCEPTED'].includes(b.status);
    if (tab === 'past') return b.status === 'COMPLETED';
    if (tab === 'cancelled') return ['CANCELLED', 'REJECTED'].includes(b.status);
    return true;
  });

  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: bookings.filter((b) => ['PENDING', 'ACCEPTED'].includes(b.status)).length },
    { id: 'past', label: 'Past', count: bookings.filter((b) => b.status === 'COMPLETED').length },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <PageWrapper title="Consultations" subtitle="Manage your patient appointments">
      <div className="card">
        <div className="px-5 border-b border-border">
          <Tabs tabs={tabs} activeTab={tab} onChange={setTab} />
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 skeleton rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<MessageCircle size={28} />} title="No consultations found" />
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((b) => (
              <div key={b.id} className="px-5 py-4 flex items-center gap-4">
                <Avatar name={`${b.patient?.firstName} ${b.patient?.lastName}`} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-text-primary">{b.patient?.firstName} {b.patient?.lastName}</p>
                  <p className="text-sm text-text-muted">
                    {formatDateTime(b.scheduledAt)} Â· <span className="text-base">{getModeIcon(b.mode)}</span> {b.mode}
                  </p>
                  {b.reason && <p className="text-xs text-text-muted mt-0.5 truncate">{b.reason}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-text-secondary">{formatCurrency(b.amount)}</span>
                  <StatusBadge status={b.status} />
                  <div className="flex gap-2">
                    {b.status === 'ACCEPTED' && (
                      <>
                        <Button size="sm" icon={<MessageCircle size={12} />} onClick={() => {
                          setNoteModal(b);
                          setNoteContent('');
                        }}>
                          Notes
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          icon={<CheckCircle size={12} />}
                          onClick={() => {
                            setPrescModal(b);
                            setMedications([{ ...EMPTY_MED }]);
                          }}
                        >
                          Complete
                        </Button>
                      </>
                    )}
                    {b.status === 'COMPLETED' && (
                      <Button size="sm" variant="outline" icon={<FileText size={12} />}>
                        View
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Note modal */}
      <Modal
        isOpen={!!noteModal}
        onClose={() => setNoteModal(null)}
        title={`Consultation Notes â€” ${noteModal?.patient?.firstName} ${noteModal?.patient?.lastName}`}
        size="lg"
        footer={
          <>
            <p className="text-xs text-text-muted mr-auto">Auto-saves every 30s</p>
            <Button variant="outline" onClick={() => setNoteModal(null)}>Close</Button>
            <Button onClick={handleSaveNote} loading={saving}>Save Note</Button>
          </>
        }
      >
        <textarea
          value={noteContent}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="Enter consultation notes..."
          className="input-base min-h-[250px] font-sans"
        />
      </Modal>

      {/* Prescription modal */}
      <Modal
        isOpen={!!prescModal}
        onClose={() => setPrescModal(null)}
        title="Create Prescription"
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setPrescModal(null)}>Cancel</Button>
            <Button onClick={handleCreatePrescription} loading={saving}>Create & Complete</Button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-text-primary">Medications</h4>
              <Button size="sm" variant="outline" onClick={() => setMedications((m) => [...m, { ...EMPTY_MED }])}>
                + Add medication
              </Button>
            </div>
            <div className="space-y-4">
              {medications.map((med, i) => (
                <div key={i} className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-bg-secondary rounded-lg">
                  <input
                    placeholder="Drug name *"
                    value={med.name}
                    onChange={(e) => setMedications((m) => m.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
                    className="input-base col-span-2 md:col-span-1"
                  />
                  <input
                    placeholder="Dosage (e.g. 500mg)"
                    value={med.dosage}
                    onChange={(e) => setMedications((m) => m.map((x, j) => j === i ? { ...x, dosage: e.target.value } : x))}
                    className="input-base"
                  />
                  <input
                    placeholder="Frequency (e.g. twice daily)"
                    value={med.frequency}
                    onChange={(e) => setMedications((m) => m.map((x, j) => j === i ? { ...x, frequency: e.target.value } : x))}
                    className="input-base"
                  />
                  <input
                    placeholder="Duration (e.g. 7 days)"
                    value={med.duration}
                    onChange={(e) => setMedications((m) => m.map((x, j) => j === i ? { ...x, duration: e.target.value } : x))}
                    className="input-base"
                  />
                  {medications.length > 1 && (
                    <button
                      onClick={() => setMedications((m) => m.filter((_, j) => j !== i))}
                      className="text-xs text-red-500 hover:text-red-700 col-span-2 md:col-span-1 text-left"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary block mb-1.5">Additional Instructions</label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="E.g. Take with food. Avoid alcohol..."
              className="input-base min-h-[80px] resize-none"
            />
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};
