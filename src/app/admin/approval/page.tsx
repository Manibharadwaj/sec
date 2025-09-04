"use client";
import { useEffect, useState } from "react";

interface User {
  id: number;
  name: string | null;
  email: string;
  role: string;
  approved: boolean;
  phone?: string;
  createdAt?: string;
}

export default function PendingUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetch("/api/admin/users/pending");
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        setUsers(data);
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  const approveUser = async (id: number) => {
    try {
      const res = await fetch("/api/admin/users/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id }),
      });

      if (!res.ok) throw new Error("Failed to approve user");

      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: any) {
      alert(err.message || "Approval failed");
    }
  };

  const rejectUser = async (id: number) => {
    try {
      const res = await fetch("/api/admin/users/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id }),
      });

      if (!res.ok) throw new Error("Failed to reject user");

      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: any) {
      alert(err.message || "Rejection failed");
    }
  };

  if (loading) return <p className="text-gray-500">Loading users...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="text-black p-6">
      <h2 className="text-2xl font-bold mb-6">Pending Approvals</h2>
      {users.length === 0 ? (
        <p className="text-gray-600">No pending users 🎉</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((u) => (
            <div
              key={u.id}
              onClick={() => setSelectedUser(u)}
              className="bg-white shadow-md rounded-lg p-5 border border-gray-200 flex flex-col justify-between cursor-pointer hover:shadow-lg transition-shadow"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-800">
                  {u.name || "Unnamed User"}
                </h3>
                <p className="text-sm text-gray-600">📧 {u.email}</p>
                <p className="text-sm text-gray-600">🎭 Role: {u.role}</p>
                <p className="text-sm text-gray-600">
                  ✅ Approved: {u.approved ? "Yes" : "No"}
                </p>
                {u.createdAt && (
                  <p className="text-sm text-gray-500">
                    📅 Joined: {new Date(u.createdAt).toLocaleDateString()}
                  </p>
                )}
                {u.phone && (
                  <p className="text-sm text-gray-600">📞 {u.phone}</p>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    approveUser(u.id);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    rejectUser(u.id);
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 relative">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              ✖
            </button>
            <h3 className="text-xl font-bold mb-4">User Details</h3>
            <div className="space-y-2">
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Role:</strong> {selectedUser.role}</p>
              <p><strong>Approved:</strong> {selectedUser.approved ? "Yes" : "No"}</p>
              {selectedUser.phone && <p><strong>Phone:</strong> {selectedUser.phone}</p>}
              {selectedUser.createdAt && (
                <p><strong>Joined:</strong> {new Date(selectedUser.createdAt).toLocaleDateString()}</p>
              )}
              {/* Placeholders for image/id proof */}
              <div className="mt-4">
                <p className="font-semibold">Profile Picture:</p>
                <img src="/placeholder-profile.png" alt="Profile" className="w-24 h-24 rounded-full border mt-2" />
              </div>
              <div className="mt-4">
                <p className="font-semibold">ID Proof:</p>
                <img src="/placeholder-id.png" alt="ID Proof" className="w-full max-h-40 object-contain border mt-2" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={async () => {
                  await approveUser(selectedUser.id);
                  setSelectedUser(null);
                }}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Approve User
              </button>
              <button
                onClick={async () => {
                  await rejectUser(selectedUser.id);
                  setSelectedUser(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Reject User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}