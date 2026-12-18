import { notifyOwner } from "@lovable.dev/email-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { availableSlots, formatDateLong, formatTime, getService, salonNow, SALON } from "@/lib/salon";

export type BookingInput = {
  serviceId: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  trap: string;
};

export type BookingResult = { ok: true } | { ok: false; reason: "taken" | "unavailable" | "error" };

async function takenTimes(date: string): Promise<string[]> {
  const { data, error } = await supabaseAdmin
    .from("booking_requests")
    .select("appointment_time")
    .eq("appointment_date", date)
    .neq("status", "cancelled");
  if (error) {
    console.error("Could not load booked times", error.message);
    throw new Error("Could not load booked times");
  }
  return data.map((row) => row.appointment_time);
}

/** Only the start times, never who booked them. */
export async function listBookedTimes(date: string): Promise<string[]> {
  return takenTimes(date);
}

export async function insertBooking(input: BookingInput): Promise<BookingResult> {
  const service = getService(input.serviceId);
  if (!service) return { ok: false, reason: "unavailable" };
  // A filled trap field means a bot: accept quietly and hold no slot for it.
  if (input.trap) return { ok: true };

  const taken = await takenTimes(input.date);
  if (taken.includes(input.time)) return { ok: false, reason: "taken" };
  if (!availableSlots(input.date, salonNow(), taken).includes(input.time)) {
    return { ok: false, reason: "unavailable" };
  }

  const id = crypto.randomUUID();
  const { error } = await supabaseAdmin.from("booking_requests").insert({
    id,
    service_id: service.id,
    service_name: service.name,
    appointment_date: input.date,
    appointment_time: input.time,
    customer_name: input.name,
    phone: input.phone,
    email: input.email || null,
    notes: input.notes || null,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, reason: "taken" };
    console.error("Could not save booking", error.message);
    return { ok: false, reason: "error" };
  }

  const result = await notifyOwner(
    {
      subject: `New booking request - ${SALON.name}`,
      text: [
        `Service: ${service.name}`,
        `When: ${formatDateLong(input.date)} at ${formatTime(input.time)}`,
        `Name: ${input.name}`,
        `Phone: ${input.phone}`,
        `Email: ${input.email || "-"}`,
        "",
        input.notes || "No notes.",
      ].join("\n"),
      ...(input.email ? { replyTo: input.email } : {}),
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `booking-${id}` },
  );
  console.log("owner notification", JSON.stringify(result));
  return { ok: true };
}

export type ContactInput = { name: string; email: string; phone: string; message: string; trap: string };

export async function insertContactMessage(input: ContactInput): Promise<{ ok: boolean }> {
  const id = crypto.randomUUID();
  const { error } = await supabaseAdmin.from("contact_messages").insert({
    id,
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    message: input.message,
  });
  if (error) {
    console.error("Could not save contact message", error.message);
    return { ok: false };
  }
  if (input.trap) return { ok: true };
  const result = await notifyOwner(
    {
      subject: `New website message - ${SALON.name}`,
      text: `Name: ${input.name}\nEmail: ${input.email}\nPhone: ${input.phone || "-"}\n\n${input.message}`,
      replyTo: input.email,
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
  );
  console.log("owner notification", JSON.stringify(result));
  return { ok: true };
}
