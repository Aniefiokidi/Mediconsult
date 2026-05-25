import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { doctorApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import { AxiosError } from 'axios';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, '0');
  return `${h}:00`;
});

interface DaySchedule {
  dayOfWeek: number;
  enabled: boolean;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

export const DoctorAvailability: React.FC = () => {
  const [schedule, setSchedule] = useState<DaySchedule[]>(
    DAYS.map((_, i) => ({ dayOfWeek: i, enabled: i >= 1 && i <= 5, startTime: '09:00', endTime: '17:00', slotDuration: 30 }))
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    doctorApi.getMyProfile().then((r) => {
      const avail = r.data.data?.availability || [];
      if (avail.length > 0) {
        setSchedule((prev) =>
          prev.map((day) => {
            const found = avail.find((a: { dayOfWeek: number }) => a.dayOfWeek === day.dayOfWeek);
            if (found) return { ...day, enabled: true, startTime: found.startTime, endTime: found.endTime, slotDuration: found.slotDuration };
            return { ...day, enabled: false };
          })
        );
      }
    });
  }, []);

  const toggle = (dayOfWeek: number) => {
    setSchedule((s) => s.map((d) => d.dayOfWeek === dayOfWeek ? { ...d, enabled: !d.enabled } : d));
  };

  const update = (dayOfWeek: number, field: keyof DaySchedule, value: string | number | boolean) => {
    setSchedule((s) => s.map((d) => d.dayOfWeek === dayOfWeek ? { ...d, [field]: value } : d));
  };

  const handleSave = async () => {
    setSaving(true);
    const slots = schedule.filter((d) => d.enabled).map(({ dayOfWeek, startTime, endTime, slotDuration }) => ({
      dayOfWeek, startTime, endTime, slotDuration,
    }));
    try {
      await doctorApi.updateAvailability(slots);
      toast.success('Availability updated');
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageWrapper
      title="Availability"
      subtitle="Set your consultation hours for each day of the week"
      actions={<Button onClick={handleSave} loading={saving}>Save Availability</Button>}
    >
      <div className="max-w-2xl space-y-3">
        {schedule.map((day) => (
          <div key={day.dayOfWeek} className={`card p-5 transition-opacity ${!day.enabled ? 'opacity-60' : ''}`}>
            <div className="flex items-center gap-4">
              <button
                onClick={() => toggle(day.dayOfWeek)}
                className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${day.enabled ? 'bg-accent' : 'bg-border'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${day.enabled ? 'translate-x-5' : ''}`} />
              </button>

              <span className="font-medium text-text-primary w-24 shrink-0">{DAYS[day.dayOfWeek]}</span>

              {day.enabled ? (
                <div className="flex items-center gap-3 flex-wrap flex-1">
                  <div className="flex items-center gap-2">
                    <Clock size={13} className="text-text-muted" />
                    <select
                      value={day.startTime}
                      onChange={(e) => update(day.dayOfWeek, 'startTime', e.target.value)}
                      className="input-base w-28 py-1.5"
                    >
                      {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <span className="text-text-muted text-sm">to</span>
                    <select
                      value={day.endTime}
                      onChange={(e) => update(day.dayOfWeek, 'endTime', e.target.value)}
                      className="input-base w-28 py-1.5"
                    >
                      {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <Select
                    options={[
                      { value: '15', label: '15 min' },
                      { value: '30', label: '30 min' },
                      { value: '45', label: '45 min' },
                      { value: '60', label: '60 min' },
                    ]}
                    value={day.slotDuration.toString()}
                    onChange={(e) => update(day.dayOfWeek, 'slotDuration', Number(e.target.value))}
                    className="w-28"
                  />
                </div>
              ) : (
                <span className="text-sm text-text-muted">Unavailable</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </PageWrapper>
  );
};
