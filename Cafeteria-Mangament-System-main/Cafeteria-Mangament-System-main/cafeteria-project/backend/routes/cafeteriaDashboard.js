const express = require('express');
const supabase = require('../database');
const { generateSlots } = require('../utils/pickupSlots');
const router = express.Router();

// GET /api/cafeteria/dashboard/stats
// Returns stats scoped to the logged-in cafeteria via req.cafeteria.id
router.get('/stats', async (req, res) => {
    try {
        const cafeteriaId = req.cafeteria.id;

        const { data: orders, error } = await supabase
            .from('orders')
            .select('id, total_amount, status, created_at')
            .eq('cafeteria_id', cafeteriaId);

        if (error) return res.status(500).json({ message: 'Database error' });

        const stats = {
            totalOrders: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            completedOrders: 0,
            todayOrders: 0,
            todayRevenue: 0
        };

        const todayDateString = new Date().toISOString().split('T')[0];

        orders.forEach(order => {
            stats.totalOrders++;
            stats.totalRevenue += order.total_amount;
            
            if (order.status === 'pending') stats.pendingOrders++;
            if (order.status === 'completed') stats.completedOrders++;

            const orderDateString = (order.created_at || '').split('T')[0];
            if (orderDateString === todayDateString) {
                stats.todayOrders++;
                stats.todayRevenue += order.total_amount;
            }
        });

        res.json(stats);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/cafeteria/dashboard/orders  — recent orders for this cafeteria
router.get('/orders', async (req, res) => {
    try {
        const cafeteriaId = req.cafeteria.id;
        
        const { data: orders, error } = await supabase
            .from('orders')
            .select('id, total_amount, status, created_at, users!inner(name, email)')
            .eq('cafeteria_id', cafeteriaId)
            .order('id', { ascending: false })
            .limit(20);

        if (error) return res.status(500).json({ message: 'Database error' });

        const formatted = orders.map(o => ({
            id: o.id,
            total_amount: o.total_amount,
            status: o.status,
            date: o.created_at,
            student_name: o.users?.name,
            student_email: o.users?.email
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/cafeteria/dashboard/slot-stats — slot-wise order counts and peak hours for today
router.get('/slot-stats', async (req, res) => {
    try {
        const cafeteriaId = req.cafeteria.id;
        const targetDate = req.query.date || new Date().toISOString().split('T')[0];

        const { data: cafe } = await supabase
            .from('cafeterias')
            .select('opening_time, closing_time, slot_duration_minutes, max_orders_per_slot, pickup_slots_enabled')
            .eq('id', cafeteriaId)
            .maybeSingle();

        const openingTime = cafe?.opening_time || '08:00';
        const closingTime = cafe?.closing_time || '18:00';
        const intervalMinutes = cafe?.slot_duration_minutes || 15;
        const maxOrders = cafe?.max_orders_per_slot || 10;

        const baseSlots = generateSlots({ openingTime, closingTime, intervalMinutes });

        const { data: orders, error } = await supabase
            .from('orders')
            .select('pickup_slot, total_amount, status')
            .eq('cafeteria_id', cafeteriaId)
            .eq('pickup_date', targetDate)
            .neq('status', 'cancelled');

        if (error) return res.status(500).json({ message: 'Database error' });

        const slotMap = {};
        let maxCount = 0;
        let totalScheduled = 0;

        (orders || []).forEach((o) => {
            if (o.pickup_slot) {
                totalScheduled++;
                if (!slotMap[o.pickup_slot]) {
                    slotMap[o.pickup_slot] = { count: 0, revenue: 0 };
                }
                slotMap[o.pickup_slot].count += 1;
                slotMap[o.pickup_slot].revenue += Number(o.total_amount) || 0;
                if (slotMap[o.pickup_slot].count > maxCount) {
                    maxCount = slotMap[o.pickup_slot].count;
                }
            }
        });

        const slotStats = baseSlots.map((s) => {
            const data = slotMap[s.value] || { count: 0, revenue: 0 };
            return {
                slot: s.value,
                label: s.label,
                count: data.count,
                revenue: data.revenue,
                capacity: maxOrders,
                isPeak: maxCount > 0 && data.count >= maxCount * 0.75,
                percentageFull: Math.min(100, Math.round((data.count / maxOrders) * 100)),
            };
        });

        // Filter to only active slots or non-zero slots, or include all for schedule
        const activeOnly = slotStats.filter((s) => s.count > 0);

        res.json({
            date: targetDate,
            totalScheduledOrders: totalScheduled,
            maxSlotCount: maxCount,
            slots: slotStats,
            activeSlots: activeOnly,
        });
    } catch (err) {
        console.error('Slot stats error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
