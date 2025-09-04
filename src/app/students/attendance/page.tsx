"use client";

import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const attendanceData = [
  { date: "2025-07-24", subject: "Math", status: "Present", remark: "On time" },
  { date: "2025-07-23", subject: "Science", status: "Absent", remark: "Sick leave submitted" },
  { date: "2025-07-22", subject: "English", status: "Present", remark: "Participated actively" },
];

export default function AttendancePage() {
  const total = attendanceData.length;
  const present = attendanceData.filter((d) => d.status === "Present").length;
  const absent = total - present;
  const percentage = ((present / total) * 100).toFixed(1);

  return (
    <div className="p-6 space-y-6 text-black">
      <h1 className="text-2xl font-bold">📊 Your Attendance</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <h2 className="text-xl font-semibold">Total</h2>
            <p className="text-3xl">{total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <h2 className="text-xl font-semibold text-green-600">Present</h2>
            <p className="text-3xl">{present}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <h2 className="text-xl font-semibold text-red-600">Absent</h2>
            <p className="text-3xl">{absent}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <h2 className="text-xl font-semibold text-blue-600">Percentage</h2>
            <p className="text-3xl">{percentage}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Table */}
      <div className="rounded-xl border p-4 shadow-sm bg-white text-black">
        <h2 className="text-lg font-semibold mb-3 text-black">📅 Daily Log</h2>
        <table className="w-full table-auto text-sm text-black">
          <thead className="bg-gray-200 text-black">
            <tr className="text-left bg-gray-100 text-black">
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Subject</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Details</th>
            </tr>
          </thead>
          <tbody>
            {attendanceData.map((entry, index) => (
              <tr key={index} className="border-b">
                <td className="px-4 py-2">{entry.date}</td>
                <td className="px-4 py-2">{entry.subject}</td>
                <td className="px-4 py-2">
                  <Badge variant={entry.status === "Present" ? "default" : "destructive"}>
                    {entry.status}
                  </Badge>
                </td>
                <td className="px-4 py-2">
                  <Dialog>
                    <DialogTrigger className="text-blue-600 hover:underline text-sm">View</DialogTrigger>
                    <DialogContent className="text-black">
                      <DialogHeader >
                        <DialogTitle  >📝 Attendance Remark</DialogTitle>
                      </DialogHeader>
                      <p className="text-black"><strong>Date:</strong> {entry.date}</p>
                      <p className="text-black"><strong>Subject:</strong> {entry.subject}</p>
                      <p className="text-black"><strong>Status:</strong> {entry.status}</p>
                      <p className="text-black"><strong>Remark:</strong> {entry.remark}</p>
                    </DialogContent>
                  </Dialog>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}