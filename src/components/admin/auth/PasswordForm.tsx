"use client";

import { useActionState, useState } from "react";

import { setPasswordAction } from "@/actions/admin/auth";

import {
  Button,
} from "@/components/ui/core/button";

export default function SetPasswordForm() {
  const [state, formAction, isPending] =
    useActionState(setPasswordAction, null);

  const [frontendError, setFrontendError] =
    useState<string | null>(null);

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    const formData = new FormData(event.currentTarget);

    const password = formData.get("password");
    const confirmPassword =
      formData.get("confirmPassword");

    if (password !== confirmPassword) {
      event.preventDefault();

      setFrontendError(
        "Password dan konfirmasi password tidak cocok!"
      );

      return;
    }

    setFrontendError(null);
  };

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 w-full"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="username" className="text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          placeholder="(opsional) nama akun admin"
          defaultValue={state?.message || ""}
          className="border rounded-md px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium">
          Password Baru
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="border rounded-md px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="confirmPassword" className="text-sm font-medium">
          Konfirmasi Password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          className="border rounded-md px-3 py-2 text-sm"
        />
      </div>

      {(frontendError || state?.message) && (
        <p className="text-sm text-red-500">
          {frontendError || state?.message}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={isPending}
      >
        {isPending
          ? "Menyimpan..."
          : "Aktivasi Akun"}
      </Button>
    </form>
  );
}