'use client';

import React, { useEffect, useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { Users, UserPlus, ClipboardList } from "lucide-react";

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border bg-white p-4 shadow-md text-black">{children}</div>;
}

function CardHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mb-2 flex justify-between items-center ${className}`}>{children}</div>;
}

function CardTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-semibold">{children}</h3>;
}

function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export default function TeacherDashboard() {
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({ name: '', subject: '', status: 'Pending', email: '', phone: '' });
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchTeachers = async () => {
    const res = await fetch('/api/teacher');
    const data = await res.json();
    setTeachers(data);
  };

  useEffect(() => { fetchTeachers(); }, []);

  const handleSave = async () => {
    const payload = { ...form };
    try {
      if (editingId !== null) {
        await fetch('/api/teacher', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingId, ...payload }),
        });
      } else {
        await fetch('/api/teacher', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }
      await fetchTeachers();
      handleCloseModal();
    } catch (err) {
      alert('Save failed');
    }
  };

  const handleDelete = async (id: number) => {
    await fetch('/api/teacher', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    await fetchTeachers();
  };

  const handleEdit = (t: any) => {
    setEditingId(t.id);
    setForm({ name: t.name, subject: t.subject, status: t.status, email: t.email, phone: t.phone });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setForm({ name: '', subject: '', status: 'Pending', email: '', phone: '' });
    setEditingId(null);
    setShowModal(false);
  };

  const teachersSummary = [
    { title: "Total Teachers", value: teachers.length, icon: <Users className="w-6 h-6 text-primary" /> },
    { title: "Active Today", value: teachers.filter(t => t.status === "ACTIVE").length, icon: <ClipboardList className="w-6 h-6 text-green-500" /> },
    { title: "On Leave", value: teachers.filter(t => t.status === "ON_LEAVE").length, icon: <UserPlus className="w-6 h-6 text-yellow-500" /> },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-black">Teachers Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {teachersSummary.map((item, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              {item.icon}
            </CardHeader>
            <CardContent><p className="text-2xl font-bold">{item.value}</p></CardContent>
          </Card>
        ))}
      </div>

      <h2 className="text-2xl font-semibold text-black mt-8">All Teachers</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.length === 0 ? (
          <div className="col-span-full flex justify-center items-center py-12">
            <span className="text-gray-500 text-lg">No teachers found</span>
          </div>
        ) : (
          teachers.map((t: any) => {
            let badgeColor = "";
            let badgeVariant: "default" | "outline" = "outline";
            let badgeText = "";
            switch (t.status) {
              case "PENDING":
                badgeColor = "bg-yellow-100 text-yellow-800 border-yellow-300";
                badgeVariant = "outline";
                badgeText = "Pending";
                break;
              case "ACTIVE":
                badgeColor = "bg-green-100 text-green-800 border-green-300";
                badgeVariant = "default";
                badgeText = "Active";
                break;
              case "ON_LEAVE":
                badgeColor = "bg-red-100 text-red-800 border-red-300";
                badgeVariant = "outline";
                badgeText = "On Leave";
                break;
              default:
                badgeColor = "bg-gray-100 text-gray-800 border-gray-300";
                badgeVariant = "outline";
                badgeText = t.status;
            }
            return (
              <Card key={t.id}>
                <CardContent className="space-y-2">
                  <h3 className="text-lg font-medium">{t.name}</h3>
                  <p>Subject: {t.subject}</p>
                  <p>Email: {t.email}</p>
                  <p>Phone: {t.phone}</p>
                  <Badge
                    variant={badgeVariant}
                    className={badgeColor}
                  >
                    {badgeText}
                  </Badge>
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => handleEdit(t)} className="text-sm text-blue-600 underline">Edit</button>
                    <button onClick={() => handleDelete(t.id)} className="text-sm text-red-600 underline">Delete</button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
{/* 
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 text-black">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
            <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Teacher' : 'Add Teacher'}</h2>
            <div className="space-y-3">
              <input placeholder="Full Name" className="w-full border p-2 rounded" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} />
              <input placeholder="Subject" className="w-full border p-2 rounded" value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })} />
              <input placeholder="Email" className="w-full border p-2 rounded" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} />
              <input placeholder="Phone" className="w-full border p-2 rounded" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} />
              <select className="w-full border p-2 rounded" value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button className="px-4 py-2 bg-gray-300 rounded" onClick={handleCloseModal}>Cancel</button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
}