import { describe, expect, it } from "vitest";
import { GALLERY, PHOTOS } from "@/lib/photos";

describe("externally hosted photos", () => {
  it("loads every photo from the asset host rather than the Vercel origin", () => {
    for (const photo of [...Object.values(PHOTOS), ...GALLERY]) {
      const url = new URL(photo.src, "https://everest-hair-appointment.vercel.app");
      expect(url.origin).toBe("https://everest-hair-appointment-studio.lovable.app");
      expect(url.pathname).toMatch(/^\/__l5e\/assets-v1\//);
    }
  });
});
