"use client";

import React from "react";

const sampleTimetable = {
  Monday: ["Math", "English", "Physics", "Break", "Biology", "History"],
  Tuesday: ["Chemistry", "PE", "Math", "Break", "English", "Computer"],
  Wednesday: ["Physics", "Biology", "Break", "History", "Math", "English"],
  Thursday: ["Computer", "English", "Chemistry", "Break", "PE", "Math"],
  Friday: ["Biology", "History", "Math", "Break", "English", "Physics"],
};

export default function StudentTimetablePage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">📅 Weekly Timetable</h1>

      <div className="overflow-auto border rounded-lg shadow-md">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-blue-100 text-blue-900 text-lg">
              <th className="border px-4 py-3 text-left">Day</th>
              {["Period 1", "Period 2", "Period 3", "Break", "Period 4", "Period 5"].map((period) => (
                <th key={period} className="border px-4 py-3 text-center">
                  {period}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-center text-gray-800">
            {Object.entries(sampleTimetable).map(([day, periods]) => (
              <tr key={day} className="hover:bg-blue-50">
                <td className="border px-4 py-3 font-semibold text-left">{day}</td>
                {periods.map((subject, index) => (
                  <td
                    key={index}
                    className={`border px-4 py-3 ${
                      subject === "Break" ? "bg-yellow-100 font-bold text-yellow-800" : ""
                    }`}
                  >
                    {subject}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 text-sm text-gray-600">
        ⏰ Note: Each period is 45 minutes long. Break is between 11:00 AM and 11:20 AM.
      </div>
    </div>
  );
}