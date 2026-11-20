import { useState, useEffect } from 'react';
import axios from 'axios';

export default function SlotWisePeakChart() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchSlotStats = async () => {
      try {
        const token = localStorage.getItem('cafeteriaToken');
        const res = await axios.get('/api/cafeteria/dashboard/slot-stats', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (isMounted) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load slot stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSlotStats();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-[#1E1E2F] p-6 rounded-2xl border border-[#594139]/30 animate-pulse">
        <div className="h-4 bg-white/10 rounded w-1/3 mb-4" />
        <div className="h-20 bg-white/5 rounded" />
      </div>
    );
  }

  const activeSlots = data?.activeSlots || [];
  const totalScheduled = data?.totalScheduledOrders || 0;

  return (
    <div className="bg-[#1E1E2F] p-6 rounded-2xl border border-[#594139]/30 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FF6B35]">timelapse</span>
            <h3 className="text-lg font-bold text-[#E3E0F8] font-['Manrope']">Peak Hours & Pickup Slots</h3>
          </div>
          <p className="text-xs text-[#e1bfb5]/70 mt-0.5">
            Slot-wise distribution of scheduled orders for today
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FF6B35]/20 text-[#FFB59D] border border-[#FF6B35]/30">
            {totalScheduled} Scheduled {totalScheduled === 1 ? 'Order' : 'Orders'}
          </span>
        </div>
      </div>

      {activeSlots.length === 0 ? (
        <div className="py-6 text-center text-[#e1bfb5]/60 text-sm bg-[#121222]/50 rounded-xl border border-white/5">
          <span className="material-symbols-outlined text-3xl mb-1 text-[#e1bfb5]/40 block">schedule</span>
          No scheduled pickup orders for today yet. Active orders will populate here by time slot.
        </div>
      ) : (
        <div className="space-y-3">
          {activeSlots.map((slot) => {
            const isPeak = slot.isPeak;
            return (
              <div
                key={slot.slot}
                className={`p-3.5 rounded-xl border transition-all ${
                  isPeak
                    ? 'bg-[#FF6B35]/10 border-[#FF6B35]/40'
                    : 'bg-[#121222]/60 border-[#594139]/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#E3E0F8] font-mono">
                      {slot.label}
                    </span>
                    {isPeak && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#FF6B35] text-[#5f1900] tracking-wide uppercase">
                        🔥 Peak Slot
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-[#FFB59D]">
                      {slot.count}{' '}
                      <span className="text-xs font-normal text-[#e1bfb5]/70">
                        / {slot.capacity} orders
                      </span>
                    </span>
                  </div>
                </div>

                {/* Progress bar towards capacity */}
                <div className="w-full bg-[#121222] h-2 rounded-full overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      slot.percentageFull >= 80
                        ? 'bg-error'
                        : isPeak
                        ? 'bg-gradient-to-r from-[#FF6B35] to-[#FFB59D]'
                        : 'bg-[#59d5fb]'
                    }`}
                    style={{ width: `${Math.min(100, slot.percentageFull)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
