"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Parent = {
  id: number;
  parentName: string;
  phone: string;
  studentName: string;
  studentId: number;
};

export default function ParentsPage() {
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchParents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/parent");
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      const normalized: Parent[] = data.map((p: any) => ({
        id: p.id,
        parentName: p.parentName || "—",
        phone: p.phone || "—",
        studentName: p.studentName || "—",
        studentId: p.studentId ?? p.student?.id ?? 0,
      }));
      setParents(normalized);
    } catch (e) {
      console.error("Failed to fetch parents:", e);
      setError("Failed to load parent data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParents();
  }, []);

  return (
    <div className="p-4 max-w-6xl mx-auto text-gray-800">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">
        👨‍👩‍👧 Parents Linked to Students
      </h1>

      {loading && (
        <div className="mb-4 text-sm text-gray-600">Loading parents...</div>
      )}
      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      <div className="overflow-x-auto rounded-lg shadow-md">
        <table className="min-w-full text-sm bg-white text-left border border-gray-200">
          <thead className="bg-blue-100 text-blue-900">
            <tr>
              <th className="p-3 font-semibold">Parent Name</th>
              <th className="p-3 font-semibold">Phone</th>
              <th className="p-3 font-semibold">Student</th>
            </tr>
          </thead>
          <tbody>
            {parents.map((parent) => (
              <tr
                key={parent.id}
                className="border-t hover:bg-gray-50 even:bg-gray-50"
              >
                <td className="p-3">{parent.parentName}</td>
                <td className="p-3">{parent.phone}</td>
                <td className="p-3">{parent.studentName}</td>
                
              </tr>
            ))}
            {!loading && parents.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center p-4 text-gray-500">
                  No parent data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}