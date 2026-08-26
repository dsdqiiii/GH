import type { FormState } from "@/lib/types/booking.types";
import type { PropertyMasterAddons } from "@/lib/types/main.types";
import { formatDateDisplay } from "@/utils/formatter.utils";

interface BookingSuccessSummaryProps {
  unitName: string;
  checkIn: string;
  nights: number;
  durationHours: number;
  bookingType: "inap" | "transit";
  form: FormState;
  addons: PropertyMasterAddons[];
  roomSubtotal: number;
  addonSubtotal: number;
  total: number;
}

export function BookingSuccessSummary({
  unitName,
  checkIn,
  nights,
  durationHours,
  bookingType,
  form,
  addons,
  roomSubtotal,
  addonSubtotal,
  total,
}: BookingSuccessSummaryProps) {
  const selectedAddons = addons.filter((addon) => form.selectedAddons[addon.id]);

  return (
    <div className="rounded-xl p-6 flex flex-col gap-5 bg-surface shadow-[0_2px_12px_rgba(31,59,54,0.08)]">
      <div className="flex flex-col items-center text-center gap-2 pb-2">
        <div className="w-12 h-12 rounded-full bg-forest/10 flex items-center justify-center">
          <svg
            className="w-6 h-6 text-forest"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-forest">
          Booking Anda Berhasil Masuk
        </h3>
        <p className="text-sm text-taupe leading-relaxed max-w-sm">
          Booking Anda sedang menunggu admin melakukan verifikasi terhadap
          bukti pembayaran. Kode booking akan segera dikirimkan setelah
          verifikasi selesai.
        </p>
      </div>

      <div className="rounded-lg border border-sand bg-white p-4 space-y-1">
        <p className="text-xs uppercase tracking-wide text-taupe mb-1">
          {bookingType === "inap" ? "Check-in" : "Tanggal Transit"}
        </p>
        <p className="text-sm font-medium text-forest">{unitName}</p>
        <p className="text-sm text-ink">{formatDateDisplay(checkIn)}</p>
        {bookingType === "inap" && nights > 0 && (
          <p className="text-xs text-taupe">{nights} malam</p>
        )}
        {bookingType === "transit" && durationHours > 0 && (
          <p className="text-xs text-taupe">{durationHours} jam</p>
        )}
      </div>

      <div className="border-t border-sand pt-3 space-y-1">
        <p className="text-sm text-taupe">Jumlah Tamu: {form.totalGuest}</p>
        {form.guestName && (
          <p className="text-sm text-taupe">Nama: {form.guestName}</p>
        )}
        {form.guestPhone && (
          <p className="text-sm text-taupe">WhatsApp: {form.guestPhone}</p>
        )}
        {form.guestEmail && (
          <p className="text-sm text-taupe">Email: {form.guestEmail}</p>
        )}
      </div>

      {selectedAddons.length > 0 && (
        <div className="border-t border-sand pt-3">
          <p className="text-sm font-medium text-forest mb-2">Tambahan</p>
          <div className="flex flex-col gap-1">
            {selectedAddons.map((addon) => (
              <p key={addon.id} className="text-sm text-taupe">
                {addon.name}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-sand pt-3 space-y-1">
        <p className="text-sm text-taupe">
          Kamar: Rp {roomSubtotal.toLocaleString("id-ID")}
        </p>
        <p className="text-sm text-taupe">
          Tambahan: Rp {addonSubtotal.toLocaleString("id-ID")}
        </p>
        <p className="font-semibold text-xl text-forest pt-1">
          Total: Rp {total.toLocaleString("id-ID")}
        </p>
      </div>
    </div>
  );
}