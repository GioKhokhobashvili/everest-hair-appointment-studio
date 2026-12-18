import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { BOOKING_STATUSES } from "@/lib/salon";

export type AdminBooking = {
  id: string;
  createdAt: string;
  serviceName: string;
  date: string;
  time: string;
  customerName: string;
  phone: string;
  email: string | null;
  notes: string | null;
  status: string;
};

export type AdminMessage = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  handled: boolean;
};

export type AdminDashboard = { isAdmin: boolean; bookings: AdminBooking[]; messages: AdminMessage[] };

// Every handler runs as the signed-in caller: the database only returns or changes rows for admins.
export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminDashboard> => {
    const { supabase, userId } = context;
    const role = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (role.error || role.data !== true) return { isAdmin: false, bookings: [], messages: [] };

    const [bookings, messages] = await Promise.all([
      supabase
        .from("booking_requests")
        .select("id, created_at, service_name, appointment_date, appointment_time, customer_name, phone, email, notes, status")
        .order("appointment_date", { ascending: false })
        .order("appointment_time", { ascending: false })
        .order("id")
        .limit(300),
      supabase
        .from("contact_messages")
        .select("id, created_at, name, email, phone, message, handled")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(300),
    ]);
    if (bookings.error || messages.error) throw new Error("Could not load the dashboard");

    return {
      isAdmin: true,
      bookings: bookings.data.map((b) => ({
        id: b.id,
        createdAt: b.created_at,
        serviceName: b.service_name,
        date: b.appointment_date,
        time: b.appointment_time,
        customerName: b.customer_name,
        phone: b.phone,
        email: b.email,
        notes: b.notes,
        status: b.status,
      })),
      messages: messages.data.map((m) => ({
        id: m.id,
        createdAt: m.created_at,
        name: m.name,
        email: m.email,
        phone: m.phone,
        message: m.message,
        handled: m.handled,
      })),
    };
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid(), status: z.enum(BOOKING_STATUSES) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("booking_requests")
      .update({ status: data.status })
      .eq("id", data.id)
      .select("id");
    if (error) return { ok: false, taken: error.code === "23505" };
    return { ok: rows.length > 0, taken: false };
  });

export const setMessageHandled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid(), handled: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("contact_messages")
      .update({ handled: data.handled })
      .eq("id", data.id)
      .select("id");
    return { ok: !error && rows.length > 0 };
  });
