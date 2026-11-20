import { useState, useEffect } from 'react';
import axios from 'axios';

export default function PickupSlotSelector({ cafeteriaId, selectedSlot, onSlotChange }) {
  const [enabled, setEnabled] = useState(true);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('asap'); // 'asap' | 'scheduled'

  useEffect(() => {
    if (!cafeteriaId) return;

    let isMounted = true;
    const fetchSlots = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('studentToken');
        const res = await axios.get(`/api/student/cafeterias/${cafeteriaId}/slots`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!isMounted) return;
        if (res.data.slots_enabled === false) {
          setEnabled(false);
          onSlotChange('');
        } else {
          setEnabled(true);
          setSlots(res.data.slots || []);
        }
      } catch (err) {
        console.error('Error fetching pickup slots:', err);
        if (isMounted) setError('Unable to load pickup slots');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSlots();
    return () => {
      isMounted = false;
    };
  }, [cafeteriaId]);

  if (!enabled) return null;

  const handleModeChange = (newMode) => {
    setMode(newMode);
    if (newMode === 'asap') {
      onSlotChange('');
    } else {
      const firstAvailable = slots.find((s) => s.is_available);
      if (firstAvailable) {
        onSlotChange(firstAvailable.value);
      }
    }
  };

  return (
    <div className="bg-[#1E1E2F] p-6 rounded-2xl border border-[#594139]/30 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#FFB59D]">schedule</span>
          <h3 className="text-base font-bold text-[#E3E0F8] font-['Manrope']">Pickup Timing</h3>
        </div>
        <span className="text-xs text-[#e1bfb5]/70 font-medium">15-min time windows</span>
      </div>

      {/* Choice: ASAP vs Scheduled */}
      <div className="grid grid-cols-2 gap-3 p-1 bg-[#121222] rounded-xl border border-[#594139]/20">
        <button
          type="button"
          onClick={() => handleModeChange('asap')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mode === 'asap'
              ? 'bg-[#FF6B35] text-[#5f1900] shadow-md shadow-[#FF6B35]/20'
              : 'text-[#e1bfb5] hover:text-[#E3E0F8]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">bolt</span>
          Standard (ASAP)
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('scheduled')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mode === 'scheduled'
              ? 'bg-[#59d5fb] text-[#003744] shadow-md shadow-[#59d5fb]/20'
              : 'text-[#e1bfb5] hover:text-[#E3E0F8]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">event</span>
          Schedule Slot
        </button>
      </div>

      {mode === 'scheduled' && (
        <div className="space-y-3 pt-2">
          <p className="text-xs text-[#e1bfb5]/80">
            Select a convenient pickup slot. Peak slots with full capacity are automatically disabled.
          </p>

          {loading ? (
            <div className="py-4 flex justify-center items-center gap-2 text-xs text-[#e1bfb5]">
              <span className="material-symbols-outlined animate-spin text-sm text-[#FFB59D]">refresh</span>
              Checking slot availability...
            </div>
          ) : error ? (
            <p className="text-xs text-error">{error}</p>
          ) : slots.length === 0 ? (
            <p className="text-xs text-[#e1bfb5]/60 italic">No remaining pickup slots available for today.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {slots.map((s) => {
                const isSelected = selectedSlot === s.value;
                const isDisabled = !s.is_available;

                return (
                  <button
                    key={s.value}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onSlotChange(s.value)}
                    className={`p-2.5 rounded-xl border text-left transition-all relative ${
                      isSelected
                        ? 'bg-[#59d5fb]/15 border-[#59d5fb] text-[#E3E0F8] ring-1 ring-[#59d5fb]'
                        : isDisabled
                        ? 'bg-[#121222]/50 border-white/5 text-[#e1bfb5]/30 cursor-not-allowed'
                        : 'bg-[#121222] border-[#594139]/30 text-[#e1bfb5] hover:border-[#FFB59D]/50 hover:text-[#E3E0F8]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{s.label.split(' - ')[0]}</span>
                      {s.is_full && (
                        <span className="text-[10px] text-red-400 font-semibold uppercase">Full</span>
                      )}
                      {s.is_past && !s.is_full && (
                        <span className="text-[10px] text-gray-500 font-semibold uppercase">Passed</span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#e1bfb5]/60 mt-0.5">
                      to {s.label.split(' - ')[1]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {selectedSlot && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#59d5fb]/10 border border-[#59d5fb]/20 text-xs text-[#59d5fb]">
              <span className="material-symbols-outlined text-sm">alarm_on</span>
              <span>
                Selected pickup slot: <strong>{selectedSlot}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
