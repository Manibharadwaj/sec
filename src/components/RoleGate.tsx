// components/RoleGate.tsx
'use client';

import { useSession } from "next-auth/react";

export default function RoleGate({
  allowed,
  children,
}: {
  allowed: string[]; // list of roles that are allowed to see content
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  if (status === "loading") return <p>Loading...</p>;

  if (!session || !allowed.includes(session.user.role)) {
    return <div>⛔ Access denied</div>;
  }

  return <>{children}</>;
}