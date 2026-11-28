"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<"neon" | "local">("local");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; storageMode?: "neon" | "local" }) => {
        if (!active) return;
        setAuthenticated(Boolean(data.authenticated));
        if (data.storageMode) setStorageMode(data.storageMode);
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#0F354C] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-[#4AA3D8] animate-spin" strokeWidth={1.7} />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        onSuccess={(mode) => {
          setStorageMode(mode);
          setAuthenticated(true);
        }}
      />
    );
  }

  return (
    <AdminDashboard
      storageMode={storageMode}
      onLogout={() => setAuthenticated(false)}
    />
  );
}
