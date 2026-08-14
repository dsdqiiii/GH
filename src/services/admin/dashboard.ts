import { supabaseAdmin } from "@/lib/supabase/admin";

export type DashboardSummary = {
  bookingHariIni: number;
  pendingOrders: number;
  confirmedBookings: number;
  checkedInNow: number;
};

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const supabase = supabaseAdmin;

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const [bookingHariIniRes, pendingOrdersRes, confirmedBookingsRes, checkedInNowRes] =
    await Promise.all([
      supabase
        .from("order_items")
        .select("id", { count: "exact", head: true })
        .eq("check_in", today),

      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "PENDING_PAYMENT"),

      // Booking yang sudah masuk (terkonfirmasi) tapi belum check-in
      supabase
        .from("order_items")
        .select("id", { count: "exact", head: true })
        .in("status_item", ["BOOKED", "CHECKED_IN", "PENDING"]),

      // Sedang berlangsung: sudah checked-in, belum checked-out
      supabase
        .from("order_items")
        .select("id", { count: "exact", head: true })
        .eq("status_item", "CHECKED_IN"),
    ]);

  if (bookingHariIniRes.error) throw bookingHariIniRes.error;
  if (pendingOrdersRes.error) throw pendingOrdersRes.error;
  if (confirmedBookingsRes.error) throw confirmedBookingsRes.error;
  if (checkedInNowRes.error) throw checkedInNowRes.error;

  return {
    bookingHariIni: bookingHariIniRes.count ?? 0,
    pendingOrders: pendingOrdersRes.count ?? 0,
    confirmedBookings: confirmedBookingsRes.count ?? 0,
    checkedInNow: checkedInNowRes.count ?? 0,
  };
}