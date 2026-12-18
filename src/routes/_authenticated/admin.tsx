import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { getAdminDashboard, setMessageHandled, updateBookingStatus, type AdminBooking } from "@/lib/admin.functions";
import { BOOKING_STATUSES, formatDateLong, formatTime, type BookingStatus } from "@/lib/salon";
import { cn } from "@/lib/utils";

const dashboardQuery = queryOptions({ queryKey: ["admin-dashboard"], queryFn: () => getAdminDashboard() });

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Bookings Dashboard | Everest Hair Salon" },
      { name: "description", content: "Manage booking requests and messages for Everest Hair Salon." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Bookings Dashboard | Everest Hair Salon" },
      { property: "og:description", content: "Manage booking requests and messages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminPage,
});

function AdminError({ reset }: ErrorComponentProps) {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-3xl font-semibold">The dashboard didn't load</h1>
      <Button className="mt-6 rounded-full" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}

function AdminNotFound() {
  return <div className="container-page py-24 text-center text-muted-foreground">Page not found.</div>;
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-accent text-accent-foreground",
  confirmed: "bg-primary text-primary-foreground",
  completed: "bg-secondary text-secondary-foreground",
  cancelled: "bg-muted text-muted-foreground line-through",
};

function isStatus(value: string): value is BookingStatus {
  return (BOOKING_STATUSES as readonly string[]).includes(value);
}

function AdminPage() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const { userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<BookingStatus | "all">("all");

  const updateStatus = useServerFn(updateBookingStatus);
  const statusMutation = useMutation({
    mutationFn: (input: { id: string; status: BookingStatus }) => updateStatus({ data: input }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.taken ? "Another booking already holds that time." : "The booking could not be updated.");
      }
      void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: () => toast.error("The booking could not be updated."),
  });

  const markHandled = useServerFn(setMessageHandled);
  const handledMutation = useMutation({
    mutationFn: (input: { id: string; handled: boolean }) => markHandled({ data: input }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
    onError: () => toast.error("The message could not be updated."),
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="eyebrow text-primary">Staff</p>
        <h1 className="mt-2 text-4xl font-semibold">Bookings dashboard</h1>
        {userEmail ? <p className="mt-1 text-sm text-muted-foreground">Signed in as {userEmail}</p> : null}
      </div>
      <Button variant="outline" className="rounded-full" onClick={() => void signOut()}>
        <LogOut aria-hidden="true" /> Sign out
      </Button>
    </div>
  );

  if (!data.isAdmin) {
    return (
      <div className="container-page py-14">
        {header}
        <p className="mt-10 max-w-lg rounded-xl border border-border bg-card p-6 text-muted-foreground">
          This account doesn't have access to the dashboard. Sign in with the salon's staff account.
        </p>
      </div>
    );
  }

  const counts = (status: BookingStatus) => data.bookings.filter((b) => b.status === status).length;
  const shown = filter === "all" ? data.bookings : data.bookings.filter((b) => b.status === filter);
  const openMessages = data.messages.filter((m) => !m.handled).length;

  return (
    <div className="container-page py-14">
      {header}

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {(
          [
            ["Pending", counts("pending")],
            ["Confirmed", counts("confirmed")],
            ["Completed", counts("completed")],
            ["New messages", openMessages],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-4xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="bookings" className="mt-10">
        <TabsList>
          <TabsTrigger value="bookings">Bookings ({data.bookings.length})</TabsTrigger>
          <TabsTrigger value="messages">Messages ({data.messages.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="mt-6">
          <div className="flex flex-wrap gap-2">
            {(["all", ...BOOKING_STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={filter === s}
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium capitalize",
                  filter === s ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50",
                )}
              >
                {s}
              </button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="mt-8 text-muted-foreground">No bookings here yet.</p>
          ) : (
            <ul className="mt-6 space-y-4">
              {shown.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  busy={statusMutation.isPending}
                  onStatus={(status) => statusMutation.mutate({ id: b.id, status })}
                />
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="messages" className="mt-6">
          {data.messages.length === 0 ? (
            <p className="text-muted-foreground">No messages yet.</p>
          ) : (
            <ul className="space-y-4">
              {data.messages.map((m) => (
                <li key={m.id} className={cn("rounded-xl border border-border bg-card p-5", m.handled && "opacity-70")}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString("en-US")}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      disabled={handledMutation.isPending}
                      onClick={() => handledMutation.mutate({ id: m.id, handled: !m.handled })}
                    >
                      {m.handled ? "Mark as new" : "Mark as handled"}
                    </Button>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                      <Mail className="size-3.5" aria-hidden="true" /> {m.email}
                    </a>
                    {m.phone ? (
                      <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                        <Phone className="size-3.5" aria-hidden="true" /> {m.phone}
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BookingCard({
  booking,
  busy,
  onStatus,
}: {
  booking: AdminBooking;
  busy: boolean;
  onStatus: (status: BookingStatus) => void;
}) {
  const status: BookingStatus = isStatus(booking.status) ? booking.status : "pending";
  const actions: { label: string; status: BookingStatus }[] = [];
  if (status === "pending") actions.push({ label: "Confirm", status: "confirmed" });
  if (status === "confirmed") actions.push({ label: "Mark completed", status: "completed" });
  if (status === "pending" || status === "confirmed") actions.push({ label: "Cancel", status: "cancelled" });
  if (status === "cancelled") actions.push({ label: "Restore", status: "pending" });

  return (
    <li className="rounded-xl border border-border bg-card p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold">
            {formatDateLong(booking.date)} · {formatTime(booking.time)}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">{booking.serviceName}</p>
        </div>
        <Badge className={cn("shrink-0 border-transparent capitalize shadow-none", STATUS_STYLES[status])}>{status}</Badge>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span className="font-semibold">{booking.customerName}</span>
        <a href={`tel:${booking.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
          <Phone className="size-3.5" aria-hidden="true" /> {booking.phone}
        </a>
        {booking.email ? (
          <a href={`mailto:${booking.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <Mail className="size-3.5" aria-hidden="true" /> {booking.email}
          </a>
        ) : null}
      </div>
      {booking.notes ? <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{booking.notes}</p> : null}
      {actions.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((a) => (
            <Button
              key={a.label}
              size="sm"
              variant={a.status === "cancelled" ? "outline" : "default"}
              className="rounded-full"
              disabled={busy}
              onClick={() => onStatus(a.status)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      ) : null}
    </li>
  );
}
