"use client";

import React from "react";
import { BookOpenIcon, EyeIcon, UsersIcon } from "lucide-react";

const classes = [
  {
    id: 1,
    grade: "Grade 6",
    section: "A",
    subject: "Mathematics",
    students: 30,
  },
  {
    id: 2,
    grade: "Grade 7",
    section: "B",
    subject: "Science",
    students: 28,
  },
  {
    id: 3,
    grade: "Grade 8",
    section: "C",
    subject: "English",
    students: 32,
  },
];

export default function TeacherClassesPage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6 text-purple-700">📚 Your Classes</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((cls) => (
          <div
            key={cls.id}
            className="rounded-2xl border border-gray-200 shadow hover:shadow-lg transition p-5 bg-white"
          >
            <h2 className="text-xl font-semibold text-purple-800">
              {cls.grade} - {cls.section}
            </h2>
            <p className="mt-1 text-gray-700">Subject: {cls.subject}</p>
            <p className="text-gray-600 text-sm">👥 {cls.students} students</p>

            <div className="flex gap-4 mt-4">
              <button className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 text-purple-800 px-3 py-1.5 rounded-xl text-sm font-medium">
                <EyeIcon className="w-4 h-4" /> View Class
              </button>
              <button className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1.5 rounded-xl text-sm font-medium">
                <UsersIcon className="w-4 h-4" /> Attendance
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}