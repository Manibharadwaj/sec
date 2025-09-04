"use client";

import { useState, useEffect, useMemo } from "react";

interface Teacher {
  id: number;
  name: string;
  subject: string;
}
interface Subject {
  id: number;
  name: string;
}
interface Day {
  id: number;
  name: string;
}
interface Period {
  id: number;
  number: number;
}
interface Section {
  id: number;
  name: string;
}
interface Slot {
  subjectId: number;
  teacherId: number;
}

// Timetable API response type
interface TimetableApiResponse {
  gridBySection: {
    [sectionId: number]: {
      [dayId: number]: {
        [periodId: number]: Slot | null;
      };
    };
  };
}

export default function TimetablePage() {
  const [grades, setGrades] = useState<{ id: number; name: string }[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  // timetable: { [dayId]: { [periodId]: Slot | null } }
  const [timetable, setTimetable] = useState<Record<number, Record<number, Slot | null>>>({});
  // Store the raw API timetable data to allow for re-extracting per section
  const [rawTimetable, setRawTimetable] = useState<TimetableApiResponse["gridBySection"] | null>(null);
  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ dayId: number; periodId: number; slot: Slot | null } | null>(null);
  const [conflictInfo, setConflictInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMeta = async () => {
      setLoading(true);
      try {
        const gradesRes = await fetch('/api/admin/metadata?type=grades');
        const gradesData = await gradesRes.json();
        setGrades(Array.isArray(gradesData) ? gradesData : []);
        setSelectedGradeId(gradesData?.[0]?.id ?? null);
      } catch (err) {
        console.error(err);
        setGrades([]);
        setSelectedGradeId(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    if (selectedGradeId === null) {
      setTeachers([]);
      return;
    }
    const fetchTeachers = async () => {
      try {
        const teachersRes = await fetch(`/api/teacher?gradeId=${selectedGradeId}`);
        const teachersData = await teachersRes.json();
        setTeachers(Array.isArray(teachersData) ? teachersData : []);
      } catch (err) {
        console.error(err);
        setTeachers([]);
      }
    };
    fetchTeachers();
  }, [selectedGradeId]);

  useEffect(() => {
    if (selectedGradeId === null) {
      setSections([]);
      setSelectedSectionId(null);
      return;
    }
    const fetchSections = async () => {
      try {
        const res = await fetch(`/api/admin/metadata?type=sections&gradeId=${selectedGradeId}`);
        const data = await res.json();
        setSections(data || []);
        if (data && data.length > 0) {
          setSelectedSectionId(data[0].id);
        } else {
          setSelectedSectionId(null);
        }
      } catch {
        setSections([]);
        setSelectedSectionId(null);
      }
    };
    fetchSections();
  }, [selectedGradeId]);

  useEffect(() => {
    if (selectedSectionId === null) {
      setTimetable({});
      setRawTimetable(null);
      return;
    }
    const fetchTimetable = async () => {
      try {
        const res = await fetch(`/api/timetable?sectionId=${selectedSectionId}`);
        const data: any = await res.json();

        // If the API responds with an array of rows, transform to gridBySection
        if (Array.isArray(data)) {
          // Each row should have: sectionId, dayId, periodId, subjectId, teacherId
          const gridBySection: TimetableApiResponse["gridBySection"] = {};
          for (const row of data) {
            const { sectionId, dayId, periodId, subjectId, teacherId } = row;
            if (sectionId == null || dayId == null || periodId == null) continue;
            if (!gridBySection[sectionId]) gridBySection[sectionId] = {};
            if (!gridBySection[sectionId][dayId]) gridBySection[sectionId][dayId] = {};
            gridBySection[sectionId][dayId][periodId] =
              subjectId != null && teacherId != null
                ? { subjectId, teacherId }
                : null;
          }
          setRawTimetable(gridBySection);
          // Extract timetable for the selected section
          const sectionGrid = gridBySection[selectedSectionId] || {};
          const mapped: Record<number, Record<number, Slot | null>> = {};
          if (Array.isArray(days) && Array.isArray(periods)) {
            days.forEach((day) => {
              const daySlots = sectionGrid[day.id] || {};
              mapped[day.id] = {};
              periods.forEach((period) => {
                mapped[day.id][period.id] = daySlots[period.id] ?? null;
              });
            });
            setTimetable(mapped);
          } else {
            setTimetable(sectionGrid);
          }
          return;
        }

        // If not an array, assume TimetableApiResponse
        setRawTimetable(data?.gridBySection ?? {});
        // Extract timetable for the selected section, mapping DB dayId/periodId to frontend IDs
        if (
          data?.gridBySection &&
          typeof data.gridBySection === "object" &&
          selectedSectionId in data.gridBySection
        ) {
          const sectionGrid = data.gridBySection[selectedSectionId] || {};
          // Defensive check: ensure keys are numbers and mapping is correct
          const mapped: Record<number, Record<number, Slot | null>> = {};
          if (Array.isArray(days) && Array.isArray(periods)) {
            days.forEach((day) => {
              const daySlots = sectionGrid[day.id] || {};
              mapped[day.id] = {};
              periods.forEach((period) => {
                mapped[day.id][period.id] = daySlots[period.id] ?? null;
              });
            });
            setTimetable(mapped);
          } else {
            setTimetable(sectionGrid);
          }
        } else {
          setTimetable({});
        }
      } catch {
        setTimetable({});
        setRawTimetable(null);
      }
    };
    fetchTimetable();
  }, [selectedSectionId, days, periods]);

  // When selectedSectionId or rawTimetable changes, extract timetable for the section
  useEffect(() => {
    if (
      selectedSectionId !== null &&
      rawTimetable &&
      typeof rawTimetable === "object" &&
      selectedSectionId in rawTimetable
    ) {
      const sectionGrid = rawTimetable[selectedSectionId] || {};
      // Map so that only valid day/period IDs are used
      const mapped: Record<number, Record<number, Slot | null>> = {};
      if (Array.isArray(days) && Array.isArray(periods)) {
        days.forEach((day) => {
          const daySlots = sectionGrid[day.id] || {};
          mapped[day.id] = {};
          periods.forEach((period) => {
            mapped[day.id][period.id] = daySlots[period.id] ?? null;
          });
        });
        setTimetable(mapped);
      } else {
        setTimetable(sectionGrid);
      }
    }
  }, [selectedSectionId, rawTimetable, days, periods]);

  useEffect(() => {
    if (!selectedSectionId || selectedGradeId === null) {
      setDays([]);
      setPeriods([]);
      setSubjects([]);
      return;
    }

    const fetchSectionMeta = async () => {
      try {
        const [daysRes, periodsRes, subjectsRes] = await Promise.all([
          fetch(`/api/admin/metadata?type=days&gradeId=${selectedGradeId}&sectionId=${selectedSectionId}`),
          fetch(`/api/admin/metadata?type=periods&gradeId=${selectedGradeId}&sectionId=${selectedSectionId}`),
          fetch(`/api/admin/metadata?type=subjects&gradeId=${selectedGradeId}&sectionId=${selectedSectionId}`)
        ]);

        const daysData = await daysRes.json();
        const periodsData = await periodsRes.json();
        const subjectsData = await subjectsRes.json();

        setDays(Array.isArray(daysData) ? daysData : []);
        setPeriods(Array.isArray(periodsData) ? periodsData : []);
        setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
      } catch (err) {
        console.error(err);
        setDays([]);
        setPeriods([]);
        setSubjects([]);
      }
    };

    fetchSectionMeta();
  }, [selectedSectionId, selectedGradeId]);

  const teacherMap = useMemo(() => {
    const map: Record<number, Teacher> = {};
    if (Array.isArray(teachers)) {
      teachers.forEach((t) => {
        if (typeof t?.id === "number") map[t.id] = t;
      });
    }
    return map;
  }, [teachers]);

  const subjectMap = useMemo(() => {
    const map: Record<number, Subject> = {};
    if (Array.isArray(subjects)) {
      subjects.forEach((s) => {
        if (typeof s?.id === "number") map[s.id] = s;
      });
    }
    return map;
  }, [subjects]);

  const openEditor = (dayId: number, periodId: number) => {
    const slot = timetable[dayId]?.[periodId] || null;
    setEditing({ dayId, periodId, slot });
    setConflictInfo(null);
  };

  const saveSlot = async (subjectId: number, teacherId: number) => {
    if (!editing || selectedSectionId === null) return;

    // Only allow valid section-specific days, periods, and subjects
    const validDayIds = Array.isArray(days) ? days.map((d) => d.id) : [];
    const validPeriodIds = Array.isArray(periods) ? periods.map((p) => p.id) : [];
    const validSubjectIds = Array.isArray(subjects) ? subjects.map((s) => s.id) : [];
    const validTeacherIds = Array.isArray(teachers) ? teachers.map((t) => t.id) : [];
    const dayId = Number(editing.dayId);
    const periodId = Number(editing.periodId);
    const subjId = Number(subjectId);
    const teachId = Number(teacherId);
    if (
      !validDayIds.includes(dayId) ||
      !validPeriodIds.includes(periodId) ||
      !validSubjectIds.includes(subjId) ||
      !validTeacherIds.includes(teachId)
    ) {
      setConflictInfo("Invalid day, period, subject, or teacher for this section.");
      return;
    }

    // check conflicts
    for (const dKey of Object.keys(timetable)) {
      const daySlots = timetable[Number(dKey)];
      if (!daySlots) continue;
      for (const pKey of Object.keys(daySlots)) {
        const s = daySlots[Number(pKey)];
        if (
          s &&
          s.teacherId === teachId &&
          Number(dKey) === dayId &&
          Number(pKey) === periodId
        )
          continue;
        if (
          s &&
          s.teacherId === teachId &&
          Number(dKey) === dayId &&
          Number(pKey) !== periodId
        ) {
          setConflictInfo("Teacher is already assigned for another period on this day.");
          return;
        }
      }
    }
    try {
      // Ensure all ids sent as numbers and valid
      const payload = {
        sectionId: Number(selectedSectionId),
        dayId,
        periodId,
        subjectId: subjId,
        teacherId: teachId,
      };
      const res = await fetch("/api/timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed");
      // Refetch timetable from API so that DB mapping is always reflected
      const updatedRes = await fetch(`/api/timetable?sectionId=${selectedSectionId}`);
      const updatedData: TimetableApiResponse = await updatedRes.json();
      setRawTimetable(updatedData?.gridBySection ?? {});
      // Defensive mapping as above
      if (
        updatedData?.gridBySection &&
        typeof updatedData.gridBySection === "object" &&
        selectedSectionId in updatedData.gridBySection
      ) {
        const sectionGrid = updatedData.gridBySection[selectedSectionId] || {};
        const mapped: Record<number, Record<number, Slot | null>> = {};
        if (Array.isArray(days) && Array.isArray(periods)) {
          days.forEach((day) => {
            const daySlots = sectionGrid[day.id] || {};
            mapped[day.id] = {};
            periods.forEach((period) => {
              mapped[day.id][period.id] = daySlots[period.id] ?? null;
            });
          });
          setTimetable(mapped);
        } else {
          setTimetable(sectionGrid);
        }
      } else {
        setTimetable({});
      }
      setEditing(null);
      setConflictInfo(null);
    } catch (e) {
      setConflictInfo("Failed to save slot");
    }
  };

  const clearSlot = async () => {
    if (!editing || selectedSectionId === null) return;
    try {
      const res = await fetch(
        `/api/timetable?sectionId=${selectedSectionId}&dayId=${editing.dayId}&periodId=${editing.periodId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed");
      setTimetable((prev) => ({
        ...prev,
        [editing.dayId]: {
          ...prev[editing.dayId],
          [editing.periodId]: null,
        },
      }));
      setEditing(null);
    } catch (e) {
      setConflictInfo("Failed to clear slot");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 text-black">
      <h1 className="text-3xl font-bold">Timetable Builder</h1>
      <div className="flex gap-4">
        <div>
          <label className="block mb-1 font-medium">Grade</label>
          <select
            className="border px-3 py-2 rounded"
            value={selectedGradeId !== null ? selectedGradeId : ""}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (!isNaN(val)) setSelectedGradeId(val);
              else setSelectedGradeId(null);
            }}
          >
            <option value="" disabled>
              -- select grade --
            </option>
            {grades.length > 0 &&
              grades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className="block mb-1 font-medium">Section</label>
          <select
            className="border px-3 py-2 rounded"
            value={selectedSectionId !== null ? selectedSectionId : ""}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (!isNaN(val)) setSelectedSectionId(val);
              else setSelectedSectionId(null);
            }}
            disabled={sections.length === 0}
          >
            <option value="" disabled>
              -- select section --
            </option>
            {sections.length > 0 &&
              sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Timetable Grid - Polished School-Style */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full align-middle">
          <table className="min-w-full border-collapse rounded-xl overflow-hidden shadow ring-1 ring-gray-200 bg-white">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 border-b border-r text-left font-semibold text-gray-700 w-40">Day / Period</th>
                {periods.map((p) => (
                  <th
                    key={p.id}
                    className="px-4 py-3 border-b border-r text-center font-semibold text-gray-700"
                  >
                    Period {p.number}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.id} className="even:bg-gray-50">
                  <td className="px-4 py-3 border-b border-r font-medium text-gray-800 bg-gray-50">{d.name}</td>
                  {Array.isArray(periods) && periods.length > 0 ? periods.map((p) => {
                    // Read the slot from timetable (which is now for selectedSectionId)
                    const slot = timetable[d.id]?.[p.id] || null;
                    const teacher = slot ? teacherMap[slot.teacherId] : null;
                    const subject = slot ? subjectMap[slot.subjectId] : null;
                    const isSelected =
                      editing && editing.dayId === d.id && editing.periodId === p.id;
                    return (
                      <td
                        key={p.id}
                        className={`px-2 py-2 border-b border-r text-center transition cursor-pointer
                          ${isSelected ? "ring-2 ring-blue-500 bg-blue-100" : ""}
                          hover:bg-blue-200 hover:ring-2 hover:ring-blue-300 hover:z-10 relative group`}
                        onClick={() => openEditor(d.id, p.id)}
                      >
                        {slot ? (
                          <div>
                            <div className="font-semibold text-blue-800">{subject?.name}</div>
                            <div className="text-xs text-gray-600">{teacher?.name}</div>
                          </div>
                        ) : (
                          <span className="text-gray-300 group-hover:text-blue-400">— empty —</span>
                        )}
                      </td>
                    );
                  }) : (
                    <td colSpan={1} className="px-2 py-2 border-b border-r text-center text-gray-400">No periods</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teacher Summary Panel */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-3">Teacher Assignment Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.isArray(teachers) && teachers.length > 0 ? (
            teachers.map((teacher) => {
              // Calculate total assignments for this teacher across all sections, days, and periods
              let total = 0;
              if (rawTimetable && typeof rawTimetable === "object") {
                for (const sectionId in rawTimetable) {
                  const sectionGrid = rawTimetable[sectionId];
                  if (sectionGrid && typeof sectionGrid === "object") {
                    for (const dayId in sectionGrid) {
                      const periodsObj = sectionGrid[dayId];
                      if (periodsObj && typeof periodsObj === "object") {
                        for (const periodId in periodsObj) {
                          const slot = periodsObj[periodId];
                          if (slot && slot.teacherId === teacher.id) {
                            total += 1;
                          }
                        }
                      }
                    }
                  }
                }
              }
              return (
                <div
                  key={teacher.id}
                  className="bg-white shadow rounded-lg p-4 flex flex-col items-start"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-semibold text-gray-900">{teacher.name}</span>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    Subject: <span className="font-medium">{teacher.subject}</span>
                  </div>
                  <div className="mt-auto">
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-bold text-sm">
                      {total} class{total === 1 ? "" : "es"} assigned
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center text-gray-400 py-8">
              No teachers found.
            </div>
          )}
        </div>
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Edit Slot</h2>
              <button onClick={() => setEditing(null)} className="text-gray-500 hover:text-gray-700">
                ✕
              </button>
            </div>
            {/* Subject Dropdown */}
            <div>
              <label className="block mb-1 font-medium">Subject</label>
              <select
                className="w-full border px-3 py-2 rounded"
                value={editing.slot?.subjectId ?? ""}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          slot: {
                            ...(prev.slot || {
                              teacherId: Array.isArray(teachers) && teachers[0]?.id || 0,
                              subjectId: Array.isArray(subjects) && subjects[0]?.id || 0,
                            }),
                            subjectId: Number(e.target.value),
                          },
                        }
                      : prev
                  )
                }
              >
                <option value="" disabled>
                  -- select --
                </option>
                {subjects.length > 0 &&
                  subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>
            {/* Teacher Dropdown */}
            <div>
              <label className="block mb-1 font-medium">Teacher</label>
              <select
                className="w-full border px-3 py-2 rounded"
                value={editing.slot?.teacherId ?? ""}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          slot: {
                            ...(prev.slot || {
                              subjectId: Array.isArray(subjects) && subjects[0]?.id || 0,
                              teacherId: Array.isArray(teachers) && teachers[0]?.id || 0,
                            }),
                            teacherId: Number(e.target.value),
                          },
                        }
                      : prev
                  )
                }
              >
                <option value="" disabled>
                  -- select --
                </option>
                {teachers.length > 0 &&
                  teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.subject})
                    </option>
                  ))}
              </select>
            </div>
            {conflictInfo && <div className="text-red-600 text-sm">{conflictInfo}</div>}
            <div className="flex justify-end gap-3">
              <button onClick={clearSlot} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                Clear
              </button>
              <button
                onClick={() => {
                  // Frontend validation: ensure IDs are valid and exist in arrays
                  const validSubjectIds = subjects.map((s) => s.id);
                  const validTeacherIds = teachers.map((t) => t.id);
                  const subjectId = Number(editing.slot?.subjectId);
                  const teacherId = Number(editing.slot?.teacherId);
                  if (
                    !validSubjectIds.includes(subjectId) ||
                    !validTeacherIds.includes(teacherId)
                  ) {
                    setConflictInfo("Please select a valid subject and teacher.");
                    return;
                  }
                  saveSlot(subjectId, teacherId);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}