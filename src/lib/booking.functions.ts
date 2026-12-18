import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { insertBooking, insertContactMessage, listBookedTimes } from "./booking.server";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const phoneSchema = z
  .string()
  .trim()
  .regex(/^[0-9+()\-.\s]{7,20}$/, "Enter a valid phone number");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = z.object({
  serviceId: z.string().min(1).max(60),
  date: dateSchema,
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .max(255)
    .refine((v) => v === "" || emailPattern.test(v), "Enter a valid email"),
  notes: z.string().trim().max(1000),
  trap: z.string().max(200),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(255).regex(emailPattern, "Enter a valid email"),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^[0-9+()\-.\s]{7,20}$/.test(v), "Enter a valid phone number"),
  message: z.string().trim().min(5).max(2000),
  trap: z.string().max(200),
});

export const getBookedTimes = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ date: dateSchema }).parse(d))
  .handler(async ({ data }) => listBookedTimes(data.date));

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => bookingSchema.parse(d))
  .handler(async ({ data }) => insertBooking(data));

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => insertContactMessage(data));
