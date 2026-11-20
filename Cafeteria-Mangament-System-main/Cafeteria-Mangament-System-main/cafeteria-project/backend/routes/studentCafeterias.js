const express = require('express');
const supabase = require('../database');
const { generateSlots, isSlotInPast } = require('../utils/pickupSlots');

const router = express.Router();

// GET all cafeterias (public info for students)
router.get('/', async (req, res) => {
    try {
        const { data: rows, error } = await supabase
            .from('cafeterias')
            .select('id, name, location, contact, profile_picture');
            
        if (error) return res.status(500).json({ message: 'Database error' });
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// GET pickup slots for a specific cafeteria and date
router.get('/:id/slots', async (req, res) => {
    try {
        const cafeteriaId = req.params.id;
        const targetDate = req.query.date || new Date().toISOString().split('T')[0];

        const { data: cafe, error: cafeErr } = await supabase
            .from('cafeterias')
            .select('id, name, pickup_slots_enabled, opening_time, closing_time, slot_duration_minutes, max_orders_per_slot')
            .eq('id', cafeteriaId)
            .maybeSingle();

        if (cafeErr || !cafe) {
            return res.status(404).json({ message: 'Cafeteria not found' });
        }

        // If slots disabled for this cafeteria
        if (cafe.pickup_slots_enabled === false) {
            return res.json({ slots_enabled: false, slots: [] });
        }

        const openingTime = cafe.opening_time || '08:00';
        const closingTime = cafe.closing_time || '18:00';
        const intervalMinutes = cafe.slot_duration_minutes || 15;
        const maxOrders = cafe.max_orders_per_slot || 10;

        const baseSlots = generateSlots({ openingTime, closingTime, intervalMinutes });

        // Query active orders for that date and cafeteria with a pickup_slot
        const { data: existingOrders, error: ordersErr } = await supabase
            .from('orders')
            .select('pickup_slot')
            .eq('cafeteria_id', cafeteriaId)
            .eq('pickup_date', targetDate)
            .neq('status', 'cancelled');

        const slotCounts = {};
        if (existingOrders) {
            existingOrders.forEach((o) => {
                if (o.pickup_slot) {
                    slotCounts[o.pickup_slot] = (slotCounts[o.pickup_slot] || 0) + 1;
                }
            });
        }

        const slots = baseSlots.map((s) => {
            const currentOrders = slotCounts[s.value] || 0;
            const isFull = currentOrders >= maxOrders;
            const isPast = isSlotInPast(s.startMinutes, targetDate);

            return {
                label: s.label,
                value: s.value,
                current_orders: currentOrders,
                max_orders: maxOrders,
                is_full: isFull,
                is_past: isPast,
                is_available: !isFull && !isPast,
            };
        });

        res.json({
            slots_enabled: true,
            date: targetDate,
            opening_time: openingTime,
            closing_time: closingTime,
            slots,
        });
    } catch (err) {
        console.error('Fetch slots error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;
