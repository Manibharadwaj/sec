"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ClipboardList, X } from "lucide-react";

const dummyData = [
  {
    id: 1,
    name: "Aryan Sharma",
    subjects: [
      { subject: "Math", grade: 92 },
      { subject: "Science", grade: 89 },
      { subject: "History", grade: 80 },
    ],
  },
  {
    id: 2,
    name: "Neha Verma",
    subjects: [
      { subject: "Math", grade: 76 },
      { subject: "Science", grade: 85 },
      { subject: "English", grade: 90 },
    ],
  },
  {
    id: 3,
    name: "Rahul Iyer",
    subjects: [
      { subject: "Math", grade: 50 },
      { subject: "English", grade: 65 },
    ],
  },
  {
    id: 4,
    name: "Ayesha Khan",
    subjects: [
      { subject: "History", grade: 66 },
      { subject: "Math", grade: 45 },
    ],
  },
];

export default function GradesPage() {
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  const chartData = dummyData.map((s) => ({
    name: s.name,
    grade: s.subjects[0]?.grade || 0,
  }));

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6 text-purple-700 flex items-center gap-2">
        <ClipboardList className="w-6 h-6" />
        Student Grades Dashboard
      </h1>

      {/* Table */}
      <div className="bg-white shadow rounded-xl overflow-hidden border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="px-4 py-2 text-left">#</th>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Top Subject</th>
              <th className="px-4 py-2 text-left">Grade</th>
            </tr>
          </thead>
          <tbody>
            {dummyData.map((student, idx) => {
              const topSubject = student.subjects[0];
              return (
                <tr
                  key={student.id}
                  onClick={() => setSelectedStudent(student)}
                  className="cursor-pointer hover:bg-gray-100 border-t"
                >
                  <td className="px-4 py-2">{idx + 1}</td>
                  <td className="px-4 py-2">{student.name}</td>
                  <td className="px-4 py-2">{topSubject.subject}</td>
                  <td
                    className={`px-4 py-2 font-semibold ${
                      topSubject.grade >= 75
                        ? "text-green-600"
                        : topSubject.grade >= 50
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {topSubject.grade}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-black"
              onClick={() => setSelectedStudent(null)}
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold mb-4">
              {selectedStudent.name}'s Grades
            </h2>
            <ul className="space-y-2">
              {selectedStudent.subjects.map((s: any, idx: number) => (
                <li
                  key={idx}
                  className="flex justify-between border-b pb-1 text-sm"
                >
                  <span className="text-gray-700">{s.subject}</span>
                  <span
                    className={`font-bold ${
                      s.grade >= 75
                        ? "text-green-600"
                        : s.grade >= 50
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {s.grade}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">Grade Chart (Top Subject)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="grade" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}