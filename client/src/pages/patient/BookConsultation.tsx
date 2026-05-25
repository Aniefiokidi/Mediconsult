import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Filter, Search, Lock, CreditCard, CheckCircle, ArrowLeft, Video, MessageCircle, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { doctorApi, bookingApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Doctor, Availability } from '../../types';
import { formatCurrency } from '../../utils/format';
import { AxiosError } from 'axios';

const SPECIALTIES = ['All', 'Cardiology', 'General Practice', 'Dermatology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Psychiatry'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PLATFORM_FEE_PCT = 0.05; // 5% platform fee

const MODE_ICONS: Record<string, React.ReactNode> = {
  CHAT: <MessageCircle size={15} />,
  AUDIO: <Mic size={15} />,
  VIDEO: <Video size={15} />,
};

interface BookingForm {
  doctorId: string;
  scheduledAt: string;
  mode: 'AUDIO' | 'VIDEO' | 'CHAT';
  reason: string;
  selectedDate: string;
  selectedTime: string;
}

type ModalStep = 'details' | 'payment';

export const BookConsultation: React.FC = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [, setSlotDuration] = useState(30);
  const [modalStep, setModalStep] = useState<ModalStep>('details');
  const [form, setForm] = useState<BookingForm>({
    doctorId: '', scheduledAt: '', mode: 'CHAT', reason: '', selectedDate: '', selectedTime: '',
  });
  const [booking, setBooking] = useState(false);
  const [payProcessing, setPayProcessing] = useState(false);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (specialty !== 'All') params.specialty = specialty;
      const res = await doctorApi.getDoctors(params);
      setDoctors(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [search, specialty]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const fetchSlots = async (doctorId: string, date: string) => {
    if (!date) return;
    try {
      const res = await doctorApi.getDoctorAvailability(doctorId, date);
      setSlots(res.data.data?.slots || []);
      setSlotDuration(res.data.data?.slotDuration || 30);
    } catch {
      setSlots([]);
    }
  };

  const handleDateChange = (date: string) => {
    setForm((f) => ({ ...f, selectedDate: date, selectedTime: '' }));
    if (selectedDoctor) fetchSlots(selectedDoctor.id, date);
  };

  const proceedToPayment = () => {
    if (!form.selectedDate || !form.selectedTime) {
      toast.error('Please select a date and time slot');
      return;
    }
    setModalStep('payment');
  };

  const handlePay = async () => {
    setPayProcessing(true);
    /* Simulate payment processing (replace with real gateway e.g. Paystack) */
    await new Promise((r) => setTimeout(r, 1800));
    setBooking(true);
    try {
      const scheduledAt = `${form.selectedDate}T${form.selectedTime}:00`;
      await bookingApi.createBooking({
        doctorId: form.doctorId,
        scheduledAt,
        mode: form.mode,
        reason: form.reason,
      });
      toast.success('Payment successful! Booking confirmed.');
      setSelectedDoctor(null);
      setModalStep('details');
      navigate('/patient/bookings');
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Booking failed. Your payment was not charged.');
    } finally {
      setBooking(false);
      setPayProcessing(false);
    }
  };

  const handleClose = () => {
    setSelectedDoctor(null);
    setModalStep('details');
    setSlots([]);
  };

  const getDayAvailability = (avail: Availability[]) => {
    return avail.map((a) => DAYS[a.dayOfWeek]).join(', ');
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  const consultationFee = selectedDoctor?.consultationFee ?? 0;
  const platformFee = Math.round(consultationFee * PLATFORM_FEE_PCT);
  const totalAmount = consultationFee + platformFee;

  return (
    <PageWrapper title="Book a Consultation" subtitle="Find a specialist and pay securely to confirm your appointment">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search doctors by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-9"
          />
        </div>
        <Select
          options={SPECIALTIES.map((s) => ({ value: s, label: s }))}
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="w-full sm:w-48"
        />
      </div>

      {/* Payment info banner */}
      <div className="flex items-center gap-3 bg-accent-light border border-accent/20 rounded-xl px-4 py-3 mb-6">
        <Lock size={15} className="text-accent shrink-0" />
        <p className="text-sm text-accent font-medium">
          Secure payment required to confirm bookings. Pay per visit or{' '}
          <button onClick={() => navigate('/patient/subscription')} className="underline font-semibold">subscribe for unlimited access.</button>
        </p>
      </div>

      {/* Doctor grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="card p-5 hover:border-accent transition-all hover:shadow-md flex flex-col">
              <div className="flex items-start gap-3 mb-4">
                <Avatar name={`${doctor.firstName} ${doctor.lastName}`} size="lg" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-text-primary truncate">
                    Dr. {doctor.firstName} {doctor.lastName}
                  </h3>
                  <p className="text-sm text-text-secondary">{doctor.specialty}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star size={12} className="text-amber-500 fill-amber-500" />
                    <span className="text-xs text-text-muted">{doctor.rating.toFixed(1)} · {doctor.totalConsultations} consultations</span>
                  </div>
                </div>
                {doctor.isVerified && <Badge variant="accent">Verified</Badge>}
              </div>

              {doctor.bio && (
                <p className="text-xs text-text-secondary line-clamp-2 mb-3">{doctor.bio}</p>
              )}

              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {['CHAT', 'AUDIO', 'VIDEO'].map((m) => (
                  <span key={m} className="inline-flex items-center gap-1 text-xs text-text-muted bg-bg-secondary px-2.5 py-1 rounded-full border border-border">
                    {MODE_ICONS[m]} {m}
                  </span>
                ))}
              </div>

              {doctor.availability && doctor.availability.length > 0 && (
                <p className="text-xs text-text-muted mb-4">
                  Available: {getDayAvailability(doctor.availability)}
                </p>
              )}

              <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
                <div>
                  <p className="text-xs text-text-muted mb-0.5">Consultation fee</p>
                  <span className="font-bold text-text-primary">{formatCurrency(doctor.consultationFee)}</span>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedDoctor(doctor);
                    setForm((f) => ({ ...f, doctorId: doctor.id, selectedDate: '', selectedTime: '' }));
                    setSlots([]);
                    setModalStep('details');
                  }}
                >
                  Book Now
                </Button>
              </div>
            </div>
          ))}
          {doctors.length === 0 && (
            <div className="col-span-3 text-center py-16 text-text-muted">
              <Filter size={32} className="mx-auto mb-3 opacity-40" />
              <p>No doctors found. Try different filters.</p>
            </div>
          )}
        </div>
      )}

      {/* Booking modal */}
      <Modal
        isOpen={!!selectedDoctor}
        onClose={handleClose}
        title={modalStep === 'details'
          ? `Book with Dr. ${selectedDoctor?.firstName} ${selectedDoctor?.lastName}`
          : 'Confirm & Pay'}
        size="lg"
        footer={
          modalStep === 'details' ? (
            <>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={proceedToPayment} icon={<CreditCard size={15} />}>
                Proceed to Payment
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setModalStep('details')} icon={<ArrowLeft size={15} />}>
                Back
              </Button>
              <Button onClick={handlePay} loading={payProcessing || booking} icon={<Lock size={15} />}>
                Pay {formatCurrency(totalAmount)}
              </Button>
            </>
          )
        }
      >
        {selectedDoctor && (
          <AnimatePresence mode="wait">
            {modalStep === 'details' ? (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Doctor summary */}
                <div className="flex items-center gap-3 p-4 bg-accent-light rounded-xl">
                  <Avatar name={`${selectedDoctor.firstName} ${selectedDoctor.lastName}`} size="md" />
                  <div className="flex-1">
                    <p className="font-semibold text-text-primary">Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}</p>
                    <p className="text-sm text-text-secondary">{selectedDoctor.specialty}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-text-muted mb-0.5">Fee per visit</p>
                    <p className="text-sm font-bold text-accent">{formatCurrency(selectedDoctor.consultationFee)}</p>
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="text-sm font-medium text-text-primary block mb-1.5">Select date</label>
                  <input
                    type="date"
                    min={minDate}
                    value={form.selectedDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="input-base"
                  />
                </div>

                {/* Time slots */}
                {form.selectedDate && (
                  <div>
                    <label className="text-sm font-medium text-text-primary block mb-2">Available time slots</label>
                    {slots.length > 0 ? (
                      <div className="grid grid-cols-4 gap-2">
                        {slots.map((slot) => (
                          <button
                            key={slot}
                            onClick={() => setForm((f) => ({ ...f, selectedTime: slot }))}
                            className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                              form.selectedTime === slot
                                ? 'bg-accent text-white border-accent shadow-sm'
                                : 'border-border text-text-secondary hover:border-accent hover:text-accent'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-text-muted bg-bg-secondary rounded-lg p-3">No slots available for this date. Try another day.</p>
                    )}
                  </div>
                )}

                {/* Mode */}
                <div>
                  <label className="text-sm font-medium text-text-primary block mb-1.5">Consultation mode</label>
                  <div className="flex gap-2">
                    {[
                      { value: 'CHAT', label: 'Chat', icon: MessageCircle },
                      { value: 'AUDIO', label: 'Audio', icon: Mic },
                      { value: 'VIDEO', label: 'Video', icon: Video },
                    ].map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => setForm((f) => ({ ...f, mode: value as 'AUDIO' | 'VIDEO' | 'CHAT' }))}
                        className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium border transition-all flex items-center justify-center gap-1.5 ${
                          form.mode === value
                            ? 'bg-accent text-white border-accent'
                            : 'border-border text-text-secondary hover:border-accent'
                        }`}
                      >
                        <Icon size={14} /> {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="text-sm font-medium text-text-primary block mb-1.5">
                    Reason for visit <span className="text-text-muted font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={form.reason}
                    onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                    placeholder="Brief description of your symptoms or concerns..."
                    className="input-base min-h-[80px] resize-none"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Booking summary */}
                <div className="bg-bg-secondary rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-text-primary mb-4">Booking summary</h4>
                  <div className="flex items-center gap-3 pb-3 border-b border-border">
                    <Avatar name={`${selectedDoctor.firstName} ${selectedDoctor.lastName}`} size="sm" />
                    <div>
                      <p className="font-semibold text-sm text-text-primary">Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}</p>
                      <p className="text-xs text-text-secondary">{selectedDoctor.specialty}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-text-secondary">
                      <span>Date & Time</span>
                      <span className="font-medium text-text-primary">
                        {new Date(form.selectedDate).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })} at {form.selectedTime}
                      </span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>Mode</span>
                      <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                        {MODE_ICONS[form.mode]} {form.mode}
                      </span>
                    </div>
                    {form.reason && (
                      <div className="flex justify-between text-text-secondary gap-4">
                        <span className="shrink-0">Reason</span>
                        <span className="font-medium text-text-primary text-right line-clamp-2">{form.reason}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="border border-border rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-text-primary">Payment breakdown</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-text-secondary">
                      <span>Consultation fee</span>
                      <span>{formatCurrency(consultationFee)}</span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>Platform fee (5%)</span>
                      <span>{formatCurrency(platformFee)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-text-primary text-base pt-2 border-t border-border">
                      <span>Total</span>
                      <span className="text-accent">{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* Security note */}
                <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
                  <CheckCircle size={16} className="text-accent mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">Secure & protected payment</p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Your payment is encrypted and processed securely. Full refund if the doctor is unavailable.
                    </p>
                  </div>
                </div>

                {payProcessing && (
                  <div className="flex items-center justify-center gap-3 py-4">
                    <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-text-secondary">Processing payment...</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </Modal>
    </PageWrapper>
  );
};
