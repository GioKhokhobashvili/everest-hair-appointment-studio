import { describe, expect, it } from "vitest";

import { availableSlots, isDateBookable, salonNow, slotsForDate } from "@/lib/salon";

// 2027-01-04 is a Monday, 2027-01-03 a Sunday.
describe("booking rules", () => {
  it("offers half-hour slots from opening, the last one 30 minutes before closing", () => {
    const monday = slotsForDate("2027-01-04");
    expect(monday[0]).toBe("10:00");
    expect(monday[1]).toBe("10:30");
    expect(monday.at(-1)).toBe("19:30");
    expect(slotsForDate("2027-01-03").at(-1)).toBe("18:30");
  });

  it("hides a time that is already taken", () => {
    const slots = availableSlots("2027-01-04", { date: "2027-01-01", minutes: 0 }, ["11:00"]);
    expect(slots).not.toContain("11:00");
    expect(slots).toContain("11:30");
  });

  it("hides times that have already passed today", () => {
    const slots = availableSlots("2027-01-04", { date: "2027-01-04", minutes: 14 * 60 }, []);
    expect(slots[0]).toBe("14:30");
  });

  it("rejects past dates, dates more than 60 days ahead and invalid dates", () => {
    expect(isDateBookable("2027-01-03", "2027-01-04")).toBe(false);
    expect(isDateBookable("2027-01-04", "2027-01-04")).toBe(true);
    expect(isDateBookable("2027-03-05", "2027-01-04")).toBe(true);
    expect(isDateBookable("2027-03-06", "2027-01-04")).toBe(false);
    expect(isDateBookable("2027-02-30", "2027-01-04")).toBe(false);
  });

  it("reads the current date and time in New York", () => {
    expect(salonNow(new Date("2027-01-05T02:15:00Z"))).toEqual({ date: "2027-01-04", minutes: 21 * 60 + 15 });
  });
});
