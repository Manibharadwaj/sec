'use client';

import { useEffect, useMemo, useState } from 'react';
import { Dialog } from '@headlessui/react';

/** Types */
type Student = {
  id: number;
  name: string;
  grade: string;
  roll?: string;
  email?: string;
  phone?: string;
  feeAmount?: number;
  amountPaid?: number;
  feeStatus?: 'Paid' | 'Unpaid' | 'Partial';
  dueDate?: string;
};
 
type FeeRecord = {
  id: number;
  studentId: number;
  name: string;
  grade: string;
  amount: number;
  paid: number;
  due: string;
  status: 'Paid' | 'Unpaid' | 'Partial';
};

const defaultGradeFee: Record<string, number> = {
  Grade1: 1500,
  Grade2: 1600,
  Grade3: 1700,
  Grade4: 1800,
  Grade5: 1900,
  Grade6: 2000,
  Grade7: 2100,
  Grade8: 2200,
  Grade9: 2300,
  Grade10: 2400,
};

const todayPlusDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export default function FeesPage() {
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Unpaid' | 'Partial'>('All');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<FeeRecord | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  /** Load students on mount */
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/student');
        if (!res.ok) throw new Error('Failed to load students');
        const students: Student[] = await res.json();

        const derived: FeeRecord[] = students.map((s) => {
          const feeAmount = s.feeAmount ?? defaultGradeFee[s.grade] ?? 0;
          const amountPaid = s.amountPaid ?? 0;
          const status = amountPaid >= feeAmount ? 'Paid' : amountPaid > 0 ? 'Partial' : 'Unpaid';

          return {
            id: s.id,
            studentId: s.id,
            name: s.name,
            grade: s.grade,
            amount: feeAmount,
            paid: amountPaid,
            due: s.dueDate ? s.dueDate.slice(0, 10) : todayPlusDays(7),
            status,
          };
        });

        setFees(derived);
      } catch (e) {
        console.error(e);
        setError('Failed to load data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /** Filter + search */
  const filtered = useMemo(() => {
    return fees
      .filter((f) => {
        if (filterStatus !== 'All' && f.status !== filterStatus) return false;
        const q = search.toLowerCase();
        return (
          f.name.toLowerCase().includes(q) ||
          f.grade.toLowerCase().includes(q) ||
          f.studentId.toString() === q
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [fees, search, filterStatus]);

  /** Payment handler — sends new total paid */
  const handlePayment = async () => {
    if (!selectedFee || !paymentAmount) return;

    const input = Number(paymentAmount.trim());
    const totalAmount = selectedFee.amount;
    const alreadyPaid = selectedFee.paid;
    const remaining = Math.max(totalAmount - alreadyPaid, 0);

    if (isNaN(input) || input <= 0 || input > remaining) {
      alert(`Amount must be between 1 and ${remaining}`);
      return;
    }

    // ✅ New total paid so far
    const newTotalPaid = alreadyPaid + input;
    const newStatus = newTotalPaid >= totalAmount ? 'Paid' : newTotalPaid > 0 ? 'Partial' : 'Unpaid';

    try {
      setSavingId(selectedFee.studentId);

      const res = await fetch('/api/student', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedFee.studentId,
          amountPaid: newTotalPaid, // send total, not incremental
          feeStatus: newStatus,
        }),
      });

      if (!res.ok) throw new Error('Payment failed');
      const updated: Student = await res.json();

      // ✅ Update UI instantly
      setFees((prev) =>
        prev.map((f) =>
          f.studentId === selectedFee.studentId
            ? {
                ...f,
                paid: updated.amountPaid ?? newTotalPaid,
                status: updated.feeStatus ?? newStatus,
              }
            : f
        )
      );
      setDialogOpen(false);
    } catch (e) {
      console.error('Payment error:', e);
      alert('Payment failed');
    } finally {
      setSavingId(null);
      setSelectedFee(null);
      setPaymentAmount('');
    }
  };

  if (loading) {
    return <div className="p-6 max-w-5xl mx-auto text-center py-10">Loading fees…</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto text-black">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">💳 Student Fees</h1>
      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      {/* Filter + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 mb-6">
        <div className="flex gap-2 flex-wrap">
          {(['All', 'Paid', 'Unpaid', 'Partial'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                filterStatus === status
                  ? status === 'Paid'
                    ? 'bg-green-600 text-white'
                    : status === 'Unpaid'
                    ? 'bg-red-600 text-white'
                    : status === 'Partial'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="ml-auto flex gap-4 flex-wrap mt-2 sm:mt-0">
          <input
            type="text"
            placeholder="Search name / grade / id..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 border rounded w-full max-w-xs text-gray-800"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl shadow">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left font-medium text-gray-700">Name</th>
              <th className="p-3 text-left font-medium text-gray-700">Grade</th>
              <th className="p-3 text-left font-medium text-gray-700">Total (₹)</th>
              <th className="p-3 text-left font-medium text-gray-700">Remaining (₹)</th>
              <th className="p-3 text-left font-medium text-gray-700">Paid (₹)</th>
              <th className="p-3 text-left font-medium text-gray-700">Due Date</th>
              <th className="p-3 text-left font-medium text-gray-700">Status</th>
              <th className="p-3 text-left font-medium text-gray-700">Pay</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-gray-500">
                  No matching records.
                </td>
              </tr>
            ) : (
              filtered.map((fee) => {
                const remaining = Math.max(fee.amount - fee.paid, 0);
                return (
                  <tr key={fee.studentId} className="border-t hover:bg-gray-50 transition">
                    <td className="p-3 font-semibold">{fee.name}</td>
                    <td className="p-3">{fee.grade}</td>
                    <td className="p-3">{fee.amount}</td>
                    <td className="p-3">{remaining}</td>
                    <td className="p-3">{fee.paid}</td>
                    <td className="p-3">{fee.due}</td>
                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium inline-block ${
                          fee.status === 'Paid'
                            ? 'bg-green-100 text-green-800'
                            : fee.status === 'Partial'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {fee.status}
                      </span>
                    </td>
                    <td className="p-3 ">
                      {fee.status === 'Paid' ? (
                        <span className="text-gray-500 text-sm">Done</span>
                      ) : (
                        <button
                          disabled={savingId === fee.studentId}
                          onClick={() => {
                            setSelectedFee(fee);
                            setDialogOpen(true);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm "
                        >
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Payment Modal */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} className="fixed z-10 inset-0 overflow-y-auto text-black">
        <div className="flex items-center justify-center min-h-screen p-4">
          <Dialog.Panel className="bg-white rounded-lg p-6 w-full max-w-sm mx-auto">
            <Dialog.Title className="text-lg font-bold mb-2">Enter Payment</Dialog.Title>
            <p className="text-sm mb-2">
              Remaining: ₹{selectedFee ? Math.max(selectedFee.amount - selectedFee.paid, 0) : 0}
            </p>
            <input
              type="number"
              className="w-full border p-2 rounded mb-4"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Enter amount"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setDialogOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded">
                Cancel
              </button>
              <button
                onClick={handlePayment}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded"
              >
                Confirm Payment
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}