"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Clock } from "lucide-react";

const timetable = {
  Monday: [
    { time: "9:00 AM - 10:00 AM", subject: "Math", room: "A101" },
    { time: "10:15 AM - 11:15 AM", subject: "Physics", room: "B203" },
  ],
  Tuesday: [
    { time: "9:00 AM - 10:00 AM", subject: "English", room: "A102" },
    { time: "11:30 AM - 12:30 PM", subject: "Biology", room: "C301" },
  ],
  Wednesday: [],
  Thursday: [],
  Friday: [],
  Saturday: [],
};

export default function StudentTimetable() {
  const days = Object.keys(timetable);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">📅 Student Timetable</h1>

      <Tabs defaultValue="Monday" className="w-full">
        <TabsList className="flex flex-wrap gap-2">
          {days.map((day) => (
            <TabsTrigger key={day} value={day}>
              {day}
            </TabsTrigger>
          ))}
        </TabsList>

        {days.map((day) => (
          <TabsContent key={day} value={day}>
            <div className="grid gap-4 sm:grid-cols-2">
              {timetable[day].length > 0 ? (
                timetable[day].map((entry, idx) => (
                  <Card key={idx}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock size={16} />
                        <span>{entry.time}</span>
                      </div>
                      <h2 className="text-lg font-semibold">{entry.subject}</h2>
                      <p className="text-sm">Room: {entry.room}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground">No classes scheduled.</p>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}