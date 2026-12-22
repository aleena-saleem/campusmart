"use client";

import { useEffect, useState } from "react";

export interface SessionUser {
  id:        string;
  email:     string;
  firstName: string;
  lastName:  string;
  role:      "BUYER" | "VENDOR" | "ADMIN";
}

interface SessionState {
  session: SessionUser | null;
  loading: boolean;
}

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ session: null, loading: true });

  useEffect(() => {
    const loadSession = () => {
      fetch("/api/auth/me", { credentials: "include" })
        .then(r => r.ok ? r.json() : null)
        .then((data: { user: SessionUser } | null) => {
          setState({ session: data?.user ?? null, loading: false });
        })
        .catch(() => setState({ session: null, loading: false }));
    };

    loadSession();
    window.addEventListener("campusmart:session-updated", loadSession);
    return () => window.removeEventListener("campusmart:session-updated", loadSession);
  }, []);

  return state;
}
