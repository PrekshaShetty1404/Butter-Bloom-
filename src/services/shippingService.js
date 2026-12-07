import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchShippingData() {
  const sb = assertSupabaseConfigured();
  const [areasRes, pickupRes, slotsRes, holidaysRes, capacityRes] = await Promise.all([
    sb.from('delivery_areas').select('*').order('display_order', { ascending: true }),
    sb.from('pickup_locations').select('*').order('is_default', { ascending: false }),
    sb.from('time_slots').select('*').order('display_order', { ascending: true }),
    sb.from('holidays_and_unavailable_dates').select('*').order('unavailable_date', { ascending: true }),
    sb.from('daily_baking_capacity').select('*').order('capacity_date', { ascending: true }),
  ]);

  if (areasRes.error) throw areasRes.error;
  if (pickupRes.error) throw pickupRes.error;
  if (slotsRes.error) throw slotsRes.error;
  if (holidaysRes.error) throw holidaysRes.error;
  if (capacityRes.error) throw capacityRes.error;

  return {
    deliveryAreas: areasRes.data || [],
    pickupLocations: pickupRes.data || [],
    timeSlots: slotsRes.data || [],
    holidays: holidaysRes.data || [],
    capacityOverrides: capacityRes.data || [],
  };
}

export async function saveDeliveryArea(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    region_name: payload.region_name?.trim() || 'Udupi',
    city: payload.city?.trim() || 'Udupi',
    locality_name: payload.locality_name.trim(),
    pincode: payload.pincode?.trim() || null,
    delivery_fee: Number(payload.delivery_fee || 0),
    free_delivery_threshold:
      payload.free_delivery_threshold === '' || payload.free_delivery_threshold === null
        ? null
        : Number(payload.free_delivery_threshold),
    min_order_value: Number(payload.min_order_value || 0),
    is_active: payload.is_active !== false,
    display_order: Number(payload.display_order || 0),
  };
  if (id) {
    const { data, error } = await sb.from('delivery_areas').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('DELIVERY_AREA_UPDATED', 'delivery_areas', id, { locality_name: data.locality_name });
    return data;
  }
  const { data, error } = await sb.from('delivery_areas').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('DELIVERY_AREA_CREATED', 'delivery_areas', data.id, { locality_name: data.locality_name });
  return data;
}

export async function deleteDeliveryArea(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('delivery_areas').delete().eq('id', id);
  if (error) throw error;
}

export async function savePickupLocation(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    location_name: payload.location_name.trim(),
    address_line_1: payload.address_line_1.trim(),
    address_line_2: payload.address_line_2?.trim() || null,
    city: payload.city?.trim() || 'Udupi',
    state: payload.state?.trim() || 'Karnataka',
    pincode: payload.pincode?.trim() || null,
    phone: payload.phone?.trim() || null,
    instructions: payload.instructions?.trim() || null,
    is_default: Boolean(payload.is_default),
    is_active: payload.is_active !== false,
  };
  if (id) {
    const { data, error } = await sb.from('pickup_locations').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('PICKUP_LOCATION_UPDATED', 'pickup_locations', id, { location_name: data.location_name });
    return data;
  }
  const { data, error } = await sb.from('pickup_locations').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('PICKUP_LOCATION_CREATED', 'pickup_locations', data.id, { location_name: data.location_name });
  return data;
}

export async function deletePickupLocation(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('pickup_locations').delete().eq('id', id);
  if (error) throw error;
}

export async function saveTimeSlot(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    label: payload.label.trim(),
    start_time: payload.start_time,
    end_time: payload.end_time,
    fulfilment_type: payload.fulfilment_type || 'both',
    max_orders: payload.max_orders === '' || payload.max_orders === null ? null : Number(payload.max_orders),
    is_active: payload.is_active !== false,
    display_order: Number(payload.display_order || 0),
  };
  if (id) {
    const { data, error } = await sb.from('time_slots').update(row).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await sb.from('time_slots').insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function deleteTimeSlot(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('time_slots').delete().eq('id', id);
  if (error) throw error;
}

export async function saveHoliday(payload) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('holidays_and_unavailable_dates')
    .insert({
      unavailable_date: payload.unavailable_date,
      reason: payload.reason.trim(),
      block_delivery: payload.block_delivery !== false,
      block_pickup: payload.block_pickup !== false,
    })
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('HOLIDAY_ADDED', 'holidays_and_unavailable_dates', data.id, { date: data.unavailable_date });
  return data;
}

export async function deleteHoliday(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('holidays_and_unavailable_dates').delete().eq('id', id);
  if (error) throw error;
}

export async function saveCapacityOverride(payload) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('daily_baking_capacity')
    .upsert(
      {
        capacity_date: payload.capacity_date,
        max_orders: payload.max_orders === '' || payload.max_orders === null ? null : Number(payload.max_orders),
        notes: payload.notes?.trim() || null,
      },
      { onConflict: 'capacity_date' }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}
