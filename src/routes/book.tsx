import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createBooking, getBookedTimes } from "@/lib/booking.functions";
import {
  availableSlots,
  formatDateLong,
  formatTime,
  getService,
  SALON,
  salonNow,
  SERVICE_CATEGORIES,
  SERVICES,
  slotsForDate,
  upcomingDates,
  weekdayOf,
  DAY_NAMES,
} from "@/lib/salon";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>): { service?: string } => {
    const service = search["service"];
    return typeof service === "string" && service.length <= 60 ? { service } : {};
  },
  head: () => ({
    meta: [
      { title: "Book an Appointment | Everest Hair Salon" },
      { name: "description", content: "Book a haircut, color or styling appointment at Everest Hair Salon in Jackson Heights. Choose your service, day and time online." },
      { property: "og:title", content: "Book an Appointment | Everest Hair Salon" },
      { property: "og:description", content: "Choose your service, day and time online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookPage,
});

type Confirmed = { serviceName: string; date: string; time: string };

function StepTitle({ step, children }: { step: number; children: string }) {
  return (
    <h2 className="flex items-center gap-3 text-2xl font-semibold md:text-3xl">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-sans text-sm font-semibold text-primary-foreground">
        {step}
      </span>
      {children}
    </h2>
  );
}

function BookPage() {
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const now = useMemo(() => salonNow(), []);
  const dates = useMemo(() => upcomingDates(now.date, 21), [now.date]);

  const [serviceId, setServiceId] = useState(() => (search.service && getService(search.service) ? search.service : ""));
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [details, setDetails] = useState({ name: "", phone: "", email: "", notes: "", trap: "" });
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);

  const fetchBooked = useServerFn(getBookedTimes);
  const booked = useQuery({
    queryKey: ["booked-times", date],
    queryFn: () => fetchBooked({ data: { date } }),
    enabled: date !== "",
  });

  const service = getService(serviceId);
  const open = date && booked.data ? availableSlots(date, salonNow(), booked.data) : [];

  const create = useServerFn(createBooking);
  const mutation = useMutation({
    mutationFn: () => create({ data: { serviceId, date, time, ...details } }),
    onSuccess: (result) => {
      if (result.ok) {
        setConfirmed({ serviceName: service?.name ?? "", date, time });
        void queryClient.invalidateQueries({ queryKey: ["booked-times"] });
        return;
      }
      if (result.reason === "error") {
        toast.error("We couldn't save your request. Please try again or call us.");
        return;
      }
      toast.error("That time was just taken. Please pick another one.");
      setTime("");
      void queryClient.invalidateQueries({ queryKey: ["booked-times", date] });
    },
    onError: () => toast.error("Please check your details and try again."),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!serviceId || !date || !time) {
      toast.error("Please choose a service, a day and a time.");
      return;
    }
    if (!mutation.isPending) mutation.mutate();
  }

  const set = (key: keyof typeof details) => (event: { target: { value: string } }) =>
    setDetails((prev) => ({ ...prev, [key]: event.target.value }));

  if (confirmed) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center" role="status">
        <CheckCircle2 className="size-14 text-primary" aria-hidden="true" />
        <h1 className="mt-6 text-4xl font-semibold md:text-5xl">Request received</h1>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">
          {confirmed.serviceName} on {formatDateLong(confirmed.date)} at {formatTime(confirmed.time)}. We'll call you to
          confirm your appointment.
        </p>
        <p className="mt-2 text-muted-foreground">
          Need to change something? Call{" "}
          <a href={SALON.phoneHref} className="font-semibold text-primary hover:underline">
            {SALON.phoneDisplay}
          </a>
          .
        </p>
        <Button asChild variant="outline" className="mt-8 rounded-full px-6">
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <PageHero eyebrow="Book online" title="Request your appointment.">
        Pick a service, a day and a time. We'll call you to confirm.
      </PageHero>

      <form onSubmit={onSubmit} className="container-page grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14 md:py-20">
        <div className="space-y-14">
          <section>
            <StepTitle step={1}>Choose a service</StepTitle>
            <div className="mt-6 space-y-7">
              {SERVICE_CATEGORIES.map((category) => (
                <fieldset key={category}>
                  <legend className="eyebrow text-muted-foreground">{category}</legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {SERVICES.filter((s) => s.category === category).map((s) => (
                      <label
                        key={s.id}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-4 rounded-lg border bg-card px-4 py-3.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                          serviceId === s.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/50",
                        )}
                      >
                        <input
                          type="radio"
                          name="service"
                          value={s.id}
                          checked={serviceId === s.id}
                          onChange={() => setServiceId(s.id)}
                          className="sr-only"
                        />
                        <span className="min-w-0">
                          <span className="block font-semibold">{s.name}</span>
                          <span className="text-sm text-muted-foreground">About {s.minutes} min</span>
                        </span>
                        <span className="shrink-0 text-sm font-semibold text-primary">from ${s.priceFrom}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </section>

          <section>
            <StepTitle step={2}>Pick a day</StepTitle>
            <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {dates.map((d) => {
                const weekday = weekdayOf(d);
                const dayName = weekday === null ? "" : (DAY_NAMES[weekday] ?? "").slice(0, 3);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={date === d}
                    aria-label={formatDateLong(d)}
                    onClick={() => {
                      setDate(d);
                      setTime("");
                    }}
                    className={cn(
                      "rounded-lg border px-2 py-3 text-center transition-colors",
                      date === d ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50",
                    )}
                  >
                    <span className="block text-xs font-medium opacity-80">{dayName}</span>
                    <span className="block font-display text-xl font-semibold">{Number(d.slice(8))}</span>
                    <span className="block text-[0.7rem] opacity-80">
                      {new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`))}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <StepTitle step={3}>Pick a time</StepTitle>
            <div className="mt-6">
              {!date ? (
                <p className="text-muted-foreground">Choose a day to see open times.</p>
              ) : booked.isPending ? (
                <p className="text-muted-foreground">Loading open times…</p>
              ) : booked.isError ? (
                <p className="text-destructive">We couldn't load the open times. Please try again or call us.</p>
              ) : open.length === 0 ? (
                <p className="text-muted-foreground">No open times left on this day. Please try another day.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {slotsForDate(date).map((slot) => {
                    const free = open.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!free}
                        aria-pressed={time === slot}
                        onClick={() => setTime(slot)}
                        className={cn(
                          "rounded-lg border px-2 py-2.5 text-sm font-medium tabular-nums transition-colors",
                          time === slot
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card hover:border-primary/50",
                          !free && "cursor-not-allowed border-dashed bg-muted text-muted-foreground line-through hover:border-border",
                        )}
                      >
                        {formatTime(slot)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section>
            <StepTitle step={4}>Your details</StepTitle>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="book-name">Full name</Label>
                <Input id="book-name" required minLength={2} maxLength={100} value={details.name} onChange={set("name")} autoComplete="name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="book-phone">Phone</Label>
                <Input id="book-phone" type="tel" required minLength={7} maxLength={20} pattern="[0-9+\(\)\-.\s]{7,20}" value={details.phone} onChange={set("phone")} autoComplete="tel" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="book-email">Email (optional)</Label>
                <Input id="book-email" type="email" maxLength={255} value={details.email} onChange={set("email")} autoComplete="email" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="book-notes">Anything we should know? (optional)</Label>
                <Textarea id="book-notes" rows={3} maxLength={1000} value={details.notes} onChange={set("notes")} />
              </div>
              <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={details.trap} onChange={set("trap")} />
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-card p-6 shadow-soft lg:sticky lg:top-24">
          <h2 className="text-2xl font-semibold">Your appointment</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="eyebrow text-muted-foreground">Service</dt>
              <dd className="mt-1 text-base font-medium">{service ? service.name : "Not chosen yet"}</dd>
              {service ? <dd className="text-muted-foreground">from ${service.priceFrom}</dd> : null}
            </div>
            <div>
              <dt className="eyebrow text-muted-foreground">Day</dt>
              <dd className="mt-1 text-base font-medium">{date ? formatDateLong(date) : "Not chosen yet"}</dd>
            </div>
            <div>
              <dt className="eyebrow text-muted-foreground">Time</dt>
              <dd className="mt-1 text-base font-medium">{time ? formatTime(time) : "Not chosen yet"}</dd>
            </div>
          </dl>
          <Button type="submit" size="lg" className="mt-7 w-full rounded-full" disabled={mutation.isPending}>
            {mutation.isPending ? "Sending…" : "Request appointment"}
          </Button>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Prefer the phone? Call{" "}
            <a href={SALON.phoneHref} className="font-semibold text-foreground hover:text-primary">
              {SALON.phoneDisplay}
            </a>
            .
          </p>
        </aside>
      </form>
    </>
  );
}
