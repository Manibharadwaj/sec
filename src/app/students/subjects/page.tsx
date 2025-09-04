"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const subjects = [
  {
    name: "Mathematics",
    teacher: "Mr. Ramesh",
    room: "A101",
    attendance: "95%",
    totalClasses: 40,
  },
  {
    name: "Physics",
    teacher: "Ms. Kavitha",
    room: "B202",
    attendance: "90%",
    totalClasses: 38,
  },
  {
    name: "Chemistry",
    teacher: "Dr. Arvind",
    room: "C303",
    attendance: "98%",
    totalClasses: 42,
  },
  {
    name: "English",
    teacher: "Mrs. Sharma",
    room: "D404",
    attendance: "92%",
    totalClasses: 39,
  },
];

export default function SubjectsPage() {
  const [selectedSubject, setSelectedSubject] = useState(null);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Subjects</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((subject, index) => (
          <Dialog key={index}>
            <DialogTrigger asChild>
              <Card
                onClick={() => setSelectedSubject(subject)}
                className="cursor-pointer hover:shadow-xl transition-shadow"
              >
                <CardContent className="p-4">
                  <h2 className="text-xl font-semibold">{subject.name}</h2>
                  <p className="text-sm text-gray-500 mt-1">{subject.teacher}</p>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{subject.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-2">
                <p><strong>Teacher:</strong> {subject.teacher}</p>
                <p><strong>Room:</strong> {subject.room}</p>
                <p><strong>Attendance:</strong> {subject.attendance}</p>
                <p><strong>Total Classes:</strong> {subject.totalClasses}</p>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
}