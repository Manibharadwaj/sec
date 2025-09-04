"use client";

import { useState } from "react";
import { CheckCircle, XCircle, CalendarDays } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"; // ✅ NEW

const dummyStudents = [
  { id: 1, name: "Aryan Sharma" },
  { id: 2, name: "Neha Verma" },
  { id: 3, name: "Rahul Iyer" },
  { id: 4, name: "Ayesha Khan" },
];

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<Record<number, "present" | "absent" | undefined>>({});
  const [submittedData, setSubmittedData] = useState<{ name: string; status: string }[]>([]); // ✅ NEW

  const handleMark = (id: number, status: "present" | "absent") => {
    setAttendance((prev) => {
      if (prev[id] === status) {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      }
      return { ...prev, [id]: status };
    });
  };

  const handleSubmit = () => {
    const result = dummyStudents.map((student) => ({
      name: student.name,
      status: attendance[student.id] || "unmarked",
    }));
    setSubmittedData(result); // ✅ Save it for chart
    console.log("Submitting attendance:", result);
    alert("Attendance submitted ✅");
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4 text-green-700 flex items-center gap-2">
        <CalendarDays className="w-6 h-6" /> Take Attendance
      </h1>

      <div className="grid gap-4">
        {dummyStudents.map((student) => (
          <div
            key={student.id}
            className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
              attendance[student.id] === "present"
                ? "bg-green-50 border-green-300"
                : attendance[student.id] === "absent"
                ? "bg-red-50 border-red-300"
                : "bg-white border-gray-200"
            }`}
          >
            <span className="font-medium text-gray-800">{student.name}</span>
            <div className="flex gap-2">
              <button
                onClick={() => handleMark(student.id, "present")}
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${
                  attendance[student.id] === "present"
                    ? "bg-green-600 text-white"
                    : "bg-green-100 hover:bg-green-200 text-green-800"
                }`}
              >
                <CheckCircle className="w-4 h-4" /> Present
              </button>
              <button
                onClick={() => handleMark(student.id, "absent")}
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${
                  attendance[student.id] === "absent"
                    ? "bg-red-600 text-white"
                    : "bg-red-100 hover:bg-red-200 text-red-800"
                }`}
              >
                <XCircle className="w-4 h-4" /> Absent
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-xl"
      >
        Submit Attendance
      </button>

      {/* ✅ Chart Section */}
{submittedData.length > 0 && (
  <div className="mt-10">
    <h2 className="text-xl font-semibold mb-2">Attendance Summary</h2>

    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={submittedData.map((item) => ({
          name: item.name,
          present: item.status === "present" ? 1 : 0,
          absent: item.status === "absent" ? 1 : 0,
        }))}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <XAxis dataKey="name" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="present" fill="#22c55e" name="Present" />
        <Bar dataKey="absent" fill="#ef4444" name="Absent" />
      </BarChart>
    </ResponsiveContainer>
  </div>
)};
    </div>
  );
}