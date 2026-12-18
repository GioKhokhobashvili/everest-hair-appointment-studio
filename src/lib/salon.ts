// Business details and booking rules. Pure and browser-safe: used by pages, server functions and tests.

export const SALON = {
  name: "Everest Hair Salon",
  phoneDisplay: "(718) 424-5956",
  phoneHref: "tel:+17184245956",
  street: "74-17 37th Ave",
  cityLine: "Jackson Heights, NY 11372",
  neighborhood: "Jackson Heights, Queens",
  mapsQuery: "74-17 37th Ave, Jackson Heights, NY 11372",
  timeZone: "America/New_York",
} as const;

export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SALON.mapsQuery)}`;
export const MAPS_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(SALON.mapsQuery)}&output=embed`;

export type ServiceCategory = "Cuts" | "Color" | "Styling" | "Treatments";

export type Service = {
  id: string;
  name: string;
  category: ServiceCategory;
  minutes: number;
  priceFrom: number;
  description: string;
};

export const SERVICE_CATEGORIES: readonly ServiceCategory[] = ["Cuts", "Color", "Styling", "Treatments"];

export const SERVICES: readonly Service[] = [
  { id: "womens-cut", name: "Women's Haircut", category: "Cuts", minutes: 45, priceFrom: 45, description: "Consultation, wash, precision cut and a simple blow-dry finish." },
  { id: "mens-cut", name: "Men's Haircut", category: "Cuts", minutes: 30, priceFrom: 25, description: "Scissor or clipper cut, tidy neckline and styling." },
  { id: "kids-cut", name: "Kids' Haircut", category: "Cuts", minutes: 30, priceFrom: 20, description: "A patient, friendly cut for children 12 and under." },
  { id: "single-color", name: "Single-Process Color", category: "Color", minutes: 90, priceFrom: 85, description: "Root touch-up or all-over color in one even shade." },
  { id: "highlights", name: "Highlights", category: "Color", minutes: 150, priceFrom: 140, description: "Partial or full foils for brightness and dimension." },
  { id: "balayage", name: "Balayage", category: "Color", minutes: 180, priceFrom: 180, description: "Hand-painted, soft grown-out color that is easy to maintain." },
  { id: "blowout", name: "Wash & Blowout", category: "Styling", minutes: 45, priceFrom: 40, description: "Shampoo, scalp massage and a smooth or bouncy blow-dry." },
  { id: "updo", name: "Special Occasion Updo", category: "Styling", minutes: 60, priceFrom: 75, description: "Pinned, braided or waved styles for weddings and events." },
  { id: "keratin", name: "Keratin Smoothing", category: "Treatments", minutes: 150, priceFrom: 200, description: "Reduces frizz and cuts down daily styling time." },
  { id: "deep-conditioning", name: "Deep Conditioning", category: "Treatments", minutes: 30, priceFrom: 30, description: "A restorative mask for dry, colored or heat-styled hair." },
];

export function getService(id: string): Service | undefined {
  return SERVICES.find((s) => s.id === id);
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

type DayHours = { open: number; close: number };

// Minutes after midnight, indexed by weekday (0 = Sunday). null means closed.
const HOURS: readonly (DayHours | null)[] = [
  { open: 10 * 60, close: 19 * 60 },
  { open: 10 * 60, close: 20 * 60 },
  { open: 10 * 60, close: 20 * 60 },
  { open: 10 * 60, close: 20 * 60 },
  { open: 10 * 60, close: 20 * 60 },
  { open: 10 * 60, close: 20 * 60 },
  { open: 10 * 60, close: 20 * 60 },
];

export const SLOT_MINUTES = 30;
export const MAX_DAYS_AHEAD = 60;

export function hoursFor(weekday: number): DayHours | null {
  return HOURS[weekday] ?? null;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function minutesToTime(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export function timeToMinutes(time: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

export function formatTime(time: string): string {
  const total = timeToMinutes(time);
  if (total === null) return time;
  const h = Math.floor(total / 60);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(total % 60)} ${suffix}`;
}

function toUtcDate(dateStr: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date;
}

function toDateStr(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function weekdayOf(dateStr: string): number | null {
  const date = toUtcDate(dateStr);
  return date ? date.getUTCDay() : null;
}

export function addDays(dateStr: string, days: number): string | null {
  const date = toUtcDate(dateStr);
  if (!date) return null;
  date.setUTCDate(date.getUTCDate() + days);
  return toDateStr(date);
}

export function formatDateLong(dateStr: string): string {
  const date = toUtcDate(dateStr);
  if (!date) return dateStr;
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(date);
}

export function formatHourLabel(minutes: number): string {
  return formatTime(minutesToTime(minutes));
}

/** The current date and time of day at the salon (New York). */
export function salonNow(now: Date = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SALON.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/** A date can be booked from today up to MAX_DAYS_AHEAD days ahead, when the salon is open. */
export function isDateBookable(dateStr: string, today: string): boolean {
  const weekday = weekdayOf(dateStr);
  if (weekday === null || hoursFor(weekday) === null) return false;
  const last = addDays(today, MAX_DAYS_AHEAD);
  return last !== null && dateStr >= today && dateStr <= last;
}

/** Every appointment start time on a date: each half hour from opening, the last one 30 minutes before closing. */
export function slotsForDate(dateStr: string): string[] {
  const weekday = weekdayOf(dateStr);
  if (weekday === null) return [];
  const hours = hoursFor(weekday);
  if (!hours) return [];
  const slots: string[] = [];
  for (let m = hours.open; m + SLOT_MINUTES <= hours.close; m += SLOT_MINUTES) slots.push(minutesToTime(m));
  return slots;
}

/** Start times a visitor can still request: not already taken, and not in the past when the date is today. */
export function availableSlots(
  dateStr: string,
  now: { date: string; minutes: number },
  taken: readonly string[],
): string[] {
  if (!isDateBookable(dateStr, now.date)) return [];
  return slotsForDate(dateStr).filter((slot) => {
    if (taken.includes(slot)) return false;
    if (dateStr !== now.date) return true;
    const start = timeToMinutes(slot);
    return start !== null && start > now.minutes;
  });
}

export function upcomingDates(today: string, count: number): string[] {
  const dates: string[] = [];
  for (let i = 0; dates.length < count && i <= MAX_DAYS_AHEAD; i++) {
    const d = addDays(today, i);
    if (d && isDateBookable(d, today)) dates.push(d);
  }
  return dates;
}

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
