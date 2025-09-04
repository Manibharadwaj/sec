'use client';

import React, { useEffect, useState } from 'react';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sections, setSections] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({
    name: '',
    sectionId: '',
    roll: '',
    phone: '',
    parent: '',
    feeAmount: '',
    dueDate: '',
    email:'',
    password:'',
  });
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingDeleteId, setLoadingDeleteId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchStudents();
    fetchSections();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/student');
      const data = await res.json();

      if (data.error) {
        console.error("API error:", data.error);
        setStudents([]);
        return;
      }

      if (Array.isArray(data)) {
        setStudents(data);
      } else if (Array.isArray((data as any).students)) {
        setStudents((data as any).students);
      } else {
        console.error("Unexpected API response format:", data);
        setStudents([]);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    }
  };

  const fetchSections = async () => {
    try {
      const res = await fetch(`/api/admin/metadata?type=sections`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setSections(data);
      } else {
        console.error("Unexpected sections response format:", data);
        setSections([]);
      }
    } catch (error) {
      console.error("Error fetching sections:", error);
      setSections([]);
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.roll) return;
    setLoadingSave(true);

    try {
      if (editingId !== null) {
        const payload: any = {
          name: form.name,
          sectionId: form.sectionId,
          roll: form.roll,
          phone: form.phone || '',
          parent: form.parent,
          feeAmount: Number(form.feeAmount) || 0,
          dueDate: form.dueDate,
          email: form.email,
          password: form.password,
        };
        // Optimistically update students state
        setStudents(prev =>
          prev.map(s => (s.id === editingId ? { ...s, ...payload } : s))
        );

        const res = await fetch('/api/student', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingId, ...payload }),
        });
        if (!res.ok) {
          throw new Error(`Failed to update student: ${res.statusText}`);
        }
        setToast({ message: 'Student updated successfully', type: 'success' });
      } else {
        const payload: any = {
          name: form.name,
          sectionId: form.sectionId,
          roll: form.roll,
          phone: form.phone || '',
          parent: form.parent,
          feeAmount: Number(form.feeAmount) || 0,
          dueDate: form.dueDate,
          email: form.email,
          password: form.password,
          approved: true,
          status: "APPROVED",
        };

        // Optimistically add new student with temporary id
        const tempId = Date.now();
        const newStudent = { id: tempId, ...payload };
        setStudents(prev => [...prev, newStudent]);

        const res = await fetch('/api/student', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`Failed to add student: ${res.statusText}`);
        }
        const createdStudent = await res.json();

        // Replace temp student with created student from server (with real id)
        setStudents(prev => prev.map(s => s.id === tempId ? createdStudent : s));

        setToast({ message: 'Student added successfully', type: 'success' });
      }
      handleCloseModal();
    } catch (err: any) {
      setToast({ message: err?.message || 'Failed to save student', type: 'error' });
      // Rollback optimistic update by refetching students
      await fetchStudents();
    } finally {
      setLoadingSave(false);
    }
  };

  const handleEdit = (student: any) => {
    setEditingId(student.id);
    setForm({
      name: student.name,
      sectionId: student.sectionId || '',
      roll: student.roll,
      phone: student.phone || '',
      parent: student.parent || '',
      feeAmount: student.feeAmount ? student.feeAmount.toString() : '',
      dueDate: student.dueDate || '',
      email: student.email || '',
      password: '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    setLoadingDeleteId(id);

    // Optimistically remove student from UI
    const prevStudents = students;
    setStudents(prev => prev.filter(s => s.id !== id));

    try {
      const res = await fetch('/api/student', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        throw new Error(`Failed to delete student: ${res.statusText}`);
      }
      setToast({ message: 'Student deleted successfully', type: 'success' });
    } catch (err: any) {
      setToast({ message: err?.message || 'Failed to delete student', type: 'error' });
      // Rollback optimistic update
      setStudents(prevStudents);
    } finally {
      setLoadingDeleteId(null);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({
      name: '',
      sectionId: '',
      roll: '',
      phone: '',
      parent: '',
      feeAmount: '',
      dueDate: '',
      email: '',
      password: '',
    });
  };

  return (
    <div className="p-6 relative">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2 rounded shadow text-white ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
          role="alert"
        >
          {toast.message}
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-700">🎓 Student Dashboard</h1>
        <button
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow"
          onClick={() => {
            setEditingId(null);
            setForm({
              name: '',
              sectionId: '',
              roll: '',
              phone: '',
              parent: '',
              feeAmount: '',
              dueDate: '',
              email: '',
              password: '',
            });
            setShowModal(true);
          }}
        >
          ➕ Add Student
        </button>
      </div>

      <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-6">
        {students.map((student: any) => {
          const sectionObj = sections.find(s => s.id === student.sectionId);
          const sectionDisplay = sectionObj ? sectionObj.name : "Unknown Section";
          return (
          <div
            key={student.id}
            className="bg-white p-5 shadow rounded-lg border border-gray-200 hover:shadow-xl transition duration-200"
          >
            <h2 className="text-xl font-semibold text-gray-800">{student.name}</h2>
            <p className="text-sm text-gray-600 mt-1">📘 Section: {sectionDisplay}</p>
            <p className="text-sm text-gray-600 mt-1">🎯 Roll No: {student.roll}</p>
            <p className="text-sm text-gray-600 mt-1">📞 {student.phone}</p>
            <p className="text-sm text-gray-600 mt-1">👨‍👩‍👧 Parent: {student.parent || 'N/A'}</p>
            <p className="text-sm text-gray-600 mt-1">💰 Fee: ₹{student.feeAmount || '0'}</p>
            <p className="text-sm text-gray-600 mt-1">📅 Due Date: {student.dueDate || 'N/A'}</p>
            <div className="mt-4 flex gap-2">
              <button
                className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handleEdit(student)}
                disabled={loadingDeleteId === student.id}
              >
                Edit
              </button>
              <button
                className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                onClick={() => handleDelete(student.id)}
                disabled={loadingDeleteId === student.id}
              >
                {loadingDeleteId === student.id ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white text-black p-6 rounded-lg w-full max-w-md shadow-xl mx-4">
            <h2 className="text-xl font-semibold mb-4">
              {editingId !== null ? '✏️ Edit Student' : '➕ Add New Student'}
            </h2>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <select
                value={form.sectionId}
                onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              >
                <option value="">Select Section</option>
                {sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Roll No"
                value={form.roll}
                onChange={(e) => setForm({ ...form, roll: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <input
                type="text"
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <input
                type="text"
                placeholder="Parent Name"
                value={form.parent}
                onChange={(e) => setForm({ ...form, parent: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <input
                type="text"
                placeholder="Fee Amount"
                value={form.feeAmount}
                onChange={(e) => setForm({ ...form, feeAmount: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <input
                type="email"
                placeholder="Student Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-gray-400 p-2 rounded"
                disabled={loadingSave}
              />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                disabled={loadingSave}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center justify-center"
                disabled={loadingSave}
              >
                {loadingSave ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}