import { useState } from "react";
import type {
  BookingFormProps,
  FormState,
  FormErrors,
  BookingPayload,
} from "@/lib/types/booking.types";
import {
  initialBookingState,
  calculateRoomSubtotal,
  calculateAddonSubtotal,
  validateBookingForm,
  buildBookingPayload,
} from "@/utils/booking.utils";
import { createBooking } from "@/actions/bookings";
import { uploadPaymentProof, PaymentProofUploadError } from "@/helpers/upload";

type SubmitStage = "idle" | "uploading" | "booking";

type UseBookingFormArgs = Pick<
  BookingFormProps,
  | "unitId"
  | "pricePerNight"
  | "pricePerHour"
  | "isLoggedIn"
  | "checkIn"
  | "duration"
  | "bookingType"
  | "addons"
>;

export function useBookingForm({
  unitId,
  pricePerNight,
  pricePerHour,
  isLoggedIn = false,
  checkIn,
  duration,
  bookingType,
  addons = [], // defensive default: prevents crash if parent hasn't loaded/passed addons yet
}: UseBookingFormArgs) {
  const [form, setForm] = useState<FormState>(initialBookingState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState<SubmitStage>("idle");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  function updateField<K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSubmitError(null);
  }

  function updateProofFile(file: File | null) {
    setProofFile(file);
    if (file) setFileError(null);
  }

  // duration adalah source of truth (malam untuk inap, jam untuk transit),
  // bukan lagi dihitung dari selisih checkIn/checkOut.
  const nights = bookingType === "inap" ? duration : 0;
  const durationHours = bookingType === "transit" ? duration : 0;

  const roomSubtotal = calculateRoomSubtotal(
    bookingType,
    nights,
    durationHours,
    pricePerNight,
    pricePerHour
  );
  const addonSubtotal = calculateAddonSubtotal(form, addons, nights);
  const total = roomSubtotal + addonSubtotal;

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateBookingForm(form, isLoggedIn);
    setErrors(validationErrors);

    const hasFileError = !proofFile;
    setFileError(
      hasFileError ? "Silakan unggah bukti pembayaran terlebih dahulu" : null
    );

    if (hasFileError || Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      setSubmitStage("uploading");
      const proofPath = await uploadPaymentProof(proofFile as File);

      const payload: BookingPayload = buildBookingPayload({
        unitId,
        bookingType,
        checkIn,
        duration,
        proofUrl: proofPath,
        form,
        isLoggedIn,
      });

      setSubmitStage("booking");
      // booking_code final baru dikirim setelah admin verifikasi pembayaran,
      // jadi hasil createBooking tidak perlu ditampung di sini.
      await createBooking(payload, undefined);

      setIsSuccess(true);
    } catch (err) {
      if (err instanceof PaymentProofUploadError) {
        setFileError(err.message);
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan. Silakan coba lagi."
        );
      }
    } finally {
      setIsSubmitting(false);
      setSubmitStage("idle");
    }
  }

  return {
    form,
    errors,
    isSubmitting,
    submitStage,
    proofFile,
    fileError,
    submitError,
    isSuccess,
    nights,
    durationHours,
    roomSubtotal,
    addonSubtotal,
    total,
    updateField,
    updateProofFile,
    handleSubmit,
  };
}