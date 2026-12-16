"use client";

import { signOut } from "next-auth/react";
import NotificationBell from "@/components/NotificationBell";
import GantiPassword from "@/components/GantiPassword";

export default function Topbar({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <header className="lms-topbar flex items-center justify-between px-8 py-5">
      <h1 className="lms-page-title">{title}</h1>
      <div className="flex items-center gap-4">
        {right}
        <GantiPassword />
        <NotificationBell />
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="btn-danger-solid"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
