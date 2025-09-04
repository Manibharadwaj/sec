"use client";

import React, { useEffect, useState } from "react";

type Subject = {
  id?: number;
  name: string;
};

type Day = {
  id?: number;
  name: string;
};

type Period = {
  id?: number;
  number: number;
};

type Section = {
  id?: number;
  name: string;
  subjects: Subject[];
  days: Day[];
  periods: Period[];
};

type Grade = {
  id: number;
  name: string;
  sections: Section[];
};

type SectionData = {
  id?: number;
  name: string;
  subjects: Subject[];
  days: Day[];
  periods: Period[];
};

export default function MetadataManager() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // State for showing the form modal
  const [showForm, setShowForm] = useState(false);
  // Form states
  const [gradeName, setGradeName] = useState("");
  const [sectionsData, setSectionsData] = useState<SectionData[]>([]);

  // New states for editing and showing options
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [showOptions, setShowOptions] = useState<string | null>(null);

  // Refetch grades function, for reuse after save
  const fetchGrades = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/metadata?type=grades");
      if (!res.ok) {
        throw new Error(`Failed to fetch metadata: ${res.statusText}`);
      }
      const data = await res.json();
      setGrades(data || []);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrades();
  }, []);

  const handleDeleteGrade = async (id: number) => {
    if (!confirm("Are you sure you want to delete this grade?")) return;
    try {
      const res = await fetch("/api/admin/metadata", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "grades", id }),
      });
      if (!res.ok) {
        throw new Error("Failed to delete grade");
      }
      setShowOptions(null);
      if(editingGrade && editingGrade.id === id) {
        setEditingGrade(null);
      }
      fetchGrades();
    } catch (err) {
      alert("Error deleting grade: " + (err as any).message);
    }
  };

  // Handlers for editing subjects, days, periods arrays inside a section
  const handleSubjectChange = (sectionIdx: number, subjectIdx: number, value: string) => {
    const newData = [...sectionsData];
    newData[sectionIdx].subjects[subjectIdx].name = value;
    setSectionsData(newData);
  };

  const handleDayChange = (sectionIdx: number, dayIdx: number, value: string) => {
    const newData = [...sectionsData];
    newData[sectionIdx].days[dayIdx].name = value;
    setSectionsData(newData);
  };

  const handlePeriodChange = (sectionIdx: number, periodIdx: number, value: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].periods[periodIdx].number = value;
    setSectionsData(newData);
  };

  const addSubject = (sectionIdx: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].subjects.push({ name: "" });
    setSectionsData(newData);
  };

  const removeSubject = (sectionIdx: number, subjectIdx: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].subjects.splice(subjectIdx, 1);
    setSectionsData(newData);
  };

  const addDay = (sectionIdx: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].days.push({ name: "" });
    setSectionsData(newData);
  };

  const removeDay = (sectionIdx: number, dayIdx: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].days.splice(dayIdx, 1);
    setSectionsData(newData);
  };

  const addPeriod = (sectionIdx: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].periods.push({ number: 1 });
    setSectionsData(newData);
  };

  const removePeriod = (sectionIdx: number, periodIdx: number) => {
    const newData = [...sectionsData];
    newData[sectionIdx].periods.splice(periodIdx, 1);
    setSectionsData(newData);
  };

  return (
    <div className="p-6 text-black  ">
      <h1 className="text-3xl font-bold mb-8 tracking-tight text-gray-900">School Metadata Manager</h1>

      {!editingGrade && (
        <>
          <button
            className="mb-8 px-6 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition-all duration-150 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
            onClick={() => setShowForm((prev) => !prev)}
          >
            Create Grade
          </button>

          {showForm && (
            <div className="mb-8 max-w-lg mx-auto p-6 bg-white rounded-2xl shadow-2xl border border-gray-100">
              <h3 className="text-xl font-bold mb-4 text-gray-800">Create New Grade</h3>
              <form
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  // Prepare data
                  const newGrade = {
                    name: gradeName,
                    sections: sectionsData.map((s) => ({
                      name: s.name,
                      subjects: s.subjects.map((subjName) => ({ name: subjName.name })),
                      days: s.days.map((d) => ({ name: d.name })),
                      periods: s.periods.map((p) => ({ number: p.number }))
                    })),
                  };
                  try {
                    const res = await fetch("/api/admin/metadata", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ type: "grades", data: newGrade }),
                    });
                    if (!res.ok) {
                      throw new Error("Failed to save grade");
                    }
                    // Clear form and hide
                    setShowForm(false);
                    setGradeName("");
                    setSectionsData([]);
                    // Refetch grades
                    fetchGrades();
                  } catch (err) {
                    alert("Error saving grade: " + (err as any).message);
                  }
                }}
              >
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Grade Name</label>
                  <input
                    className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-150 px-3 py-2 rounded-lg w-full bg-gray-50 shadow-sm text-gray-800 outline-none"
                    value={gradeName}
                    onChange={(e) => setGradeName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Sections</label>
                  <div className="space-y-4">
                  {sectionsData.map((sec, idx) => (
                    <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm space-y-3">
                      <input
                        className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-150 px-3 py-2 rounded-lg w-full bg-white shadow-sm text-gray-800 outline-none mb-2"
                        placeholder="Section Name"
                        value={sec.name}
                        onChange={(e) => {
                          const newData = [...sectionsData];
                          newData[idx].name = e.target.value;
                          setSectionsData(newData);
                        }}
                      />
                      <div className="space-y-2">
                        <label className="font-medium text-gray-600">Subjects</label>
                        {sec.subjects.map((subj, sidx) => (
                          <div key={sidx} className="flex gap-2 mb-1 items-center">
                            <input
                              className="border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-150 px-3 py-1.5 rounded-md flex-grow bg-white shadow-sm text-gray-800 outline-none"
                              value={subj.name}
                              onChange={(e) => handleSubjectChange(idx, sidx, e.target.value)}
                              placeholder="Subject Name"
                              required
                            />
                            <button
                              type="button"
                              className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-all duration-100 shadow-sm"
                              onClick={() => removeSubject(idx, sidx)}
                              aria-label="Remove Subject"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md mt-1 text-sm font-medium shadow transition-all"
                          onClick={() => addSubject(idx)}
                        >
                          Add Subject
                        </button>
                      </div>
                      <div className="space-y-2">
                        <label className="font-medium text-gray-600">Days</label>
                        {sec.days.map((day, didx) => (
                          <div key={didx} className="flex gap-2 mb-1 items-center">
                            <input
                              className="border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-150 px-3 py-1.5 rounded-md flex-grow bg-white shadow-sm text-gray-800 outline-none"
                              value={day.name}
                              onChange={(e) => handleDayChange(idx, didx, e.target.value)}
                              placeholder="Day Name"
                              required
                            />
                            <button
                              type="button"
                              className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-all duration-100 shadow-sm"
                              onClick={() => removeDay(idx, didx)}
                              aria-label="Remove Day"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md mt-1 text-sm font-medium shadow transition-all"
                          onClick={() => addDay(idx)}
                        >
                          Add Day
                        </button>
                      </div>
                      <div className="space-y-2">
                        <label className="font-medium text-gray-600">Periods</label>
                        {sec.periods.map((period, pidx) => (
                          <div key={pidx} className="flex gap-2 mb-1 items-center">
                            <input
                              className="border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-150 px-3 py-1.5 rounded-md flex-grow bg-white shadow-sm text-gray-800 outline-none"
                              type="number"
                              min={1}
                              value={period.number}
                              onChange={(e) => handlePeriodChange(idx, pidx, Number(e.target.value))}
                              required
                            />
                            <button
                              type="button"
                              className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-all duration-100 shadow-sm"
                              onClick={() => removePeriod(idx, pidx)}
                              aria-label="Remove Period"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md mt-1 text-sm font-medium shadow transition-all"
                          onClick={() => addPeriod(idx)}
                        >
                          Add Period
                        </button>
                      </div>
                    </div>
                  ))}
                  </div>
                  <button
                    type="button"
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow font-semibold transition-all"
                    onClick={() =>
                      setSectionsData([
                        ...sectionsData,
                        { name: "", subjects: [{ name: "" }], days: [{ name: "" }], periods: [{ number: 1 }] }
                      ])
                    }
                  >
                    Add Section
                  </button>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg shadow font-semibold transition-all"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-lg shadow font-semibold transition-all"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}

      {editingGrade && (
        <div className="mb-8 max-w-lg mx-auto p-6 bg-white rounded-2xl shadow-2xl border border-gray-100">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Edit Grade</h3>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const updatedGrade = {
                name: gradeName,
                sections: sectionsData.map((s) => ({
                  id: s.id,
                  name: s.name,
                  subjects: s.subjects.map((sub) =>
                    sub.id ? { id: sub.id, name: sub.name } : { name: sub.name }
                  ),
                  days: s.days.map((d) =>
                    d.id ? { id: d.id, name: d.name } : { name: d.name }
                  ),
                  periods: s.periods.map((p) =>
                    p.id ? { id: p.id, number: p.number } : { number: p.number }
                  )
                })),
              };
              try {
                const res = await fetch("/api/admin/metadata", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ type: "grades", id: editingGrade.id, data: updatedGrade }),
                });
                if (!res.ok) {
                  throw new Error("Failed to update grade");
                }
                setEditingGrade(null);
                setGradeName("");
                setSectionsData([]);
                fetchGrades();
              } catch (err) {
                alert("Error updating grade: " + (err as any).message);
              }
            }}
          >
            <div>
              <label className="block mb-1 font-semibold text-gray-700">Grade Name</label>
              <input
                className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-150 px-3 py-2 rounded-lg w-full bg-gray-50 shadow-sm text-gray-800 outline-none"
                value={gradeName}
                onChange={(e) => setGradeName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold text-gray-700">Sections</label>
              <div className="space-y-4">
              {sectionsData.map((sec, idx) => (
                <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm space-y-3">
                  <input
                    className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-150 px-3 py-2 rounded-lg w-full bg-white shadow-sm text-gray-800 outline-none mb-2"
                    placeholder="Section Name"
                    value={sec.name}
                    onChange={(e) => {
                      const newData = [...sectionsData];
                      newData[idx].name = e.target.value;
                      setSectionsData(newData);
                    }}
                  />
                  <div className="space-y-2">
                    <label className="font-medium text-gray-600">Subjects</label>
                    {sec.subjects.map((subj, sidx) => (
                      <div key={sidx} className="flex gap-2 mb-1 items-center">
                        <input
                          className="border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-150 px-3 py-1.5 rounded-md flex-grow bg-white shadow-sm text-gray-800 outline-none"
                          value={subj.name}
                          onChange={(e) => handleSubjectChange(idx, sidx, e.target.value)}
                          placeholder="Subject Name"
                          required
                        />
                        <button
                          type="button"
                          className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-all duration-100 shadow-sm"
                          onClick={() => removeSubject(idx, sidx)}
                          aria-label="Remove Subject"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md mt-1 text-sm font-medium shadow transition-all"
                      onClick={() => addSubject(idx)}
                    >
                      Add Subject
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="font-medium text-gray-600">Days</label>
                    {sec.days.map((day, didx) => (
                      <div key={didx} className="flex gap-2 mb-1 items-center">
                        <input
                          className="border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-150 px-3 py-1.5 rounded-md flex-grow bg-white shadow-sm text-gray-800 outline-none"
                          value={day.name}
                          onChange={(e) => handleDayChange(idx, didx, e.target.value)}
                          placeholder="Day Name"
                          required
                        />
                        <button
                          type="button"
                          className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-all duration-100 shadow-sm"
                          onClick={() => removeDay(idx, didx)}
                          aria-label="Remove Day"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md mt-1 text-sm font-medium shadow transition-all"
                      onClick={() => addDay(idx)}
                    >
                      Add Day
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="font-medium text-gray-600">Periods</label>
                    {sec.periods.map((period, pidx) => (
                      <div key={pidx} className="flex gap-2 mb-1 items-center">
                        <input
                          className="border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-150 px-3 py-1.5 rounded-md flex-grow bg-white shadow-sm text-gray-800 outline-none"
                          type="number"
                          min={1}
                          value={period.number}
                          onChange={(e) => handlePeriodChange(idx, pidx, Number(e.target.value))}
                          required
                        />
                        <button
                          type="button"
                          className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded transition-all duration-100 shadow-sm"
                          onClick={() => removePeriod(idx, pidx)}
                          aria-label="Remove Period"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md mt-1 text-sm font-medium shadow transition-all"
                      onClick={() => addPeriod(idx)}
                    >
                      Add Period
                    </button>
                  </div>
                </div>
              ))}
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg shadow font-semibold transition-all"
              >
                Update
              </button>
              <button
                type="button"
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-lg shadow font-semibold transition-all"
                onClick={() => {
                  setEditingGrade(null);
                  setGradeName("");
                  setSectionsData([]);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && <p>Loading grades...</p>}

      {error && <p className="text-red-600">Error: {error}</p>}

      {!loading && !error && grades.length === 0 && <p>No grades found.</p>}

      {!loading && !error && grades.length > 0 && (
        <div className="space-y-8">
          {grades.map((grade) => (
            <div
              key={grade.id}
              className="bg-white border border-gray-200 rounded-2xl shadow-lg transition-shadow duration-200 hover:shadow-2xl p-7"
            >
              <div
                className="cursor-pointer"
                onClick={() => setShowOptions(showOptions === grade.id.toString() ? null : grade.id.toString())}
              >
                <h2 className="text-2xl font-bold mb-4 text-gray-800 tracking-tight">{grade.name}</h2>
              </div>
              <div className="space-y-5">
                {grade.sections.map((section) => (
                  <div
                    key={section.id}
                    className="bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 mb-2 shadow-sm transition-all duration-150 hover:bg-gray-100"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:gap-6 mb-2">
                      <p className="font-semibold text-gray-700 mb-1 md:mb-0">
                        <span className="text-blue-600">Section:</span> {section.name}
                      </p>
                    </div>
                    <div className="flex flex-col md:flex-row md:gap-6 text-sm">
                      <div className="mb-1 md:mb-0">
                        <span className="font-medium text-gray-600">Subjects:</span>{" "}
                        <span className="text-gray-800">
                          {(section.subjects ?? []).map((s) => s.name).join(", ") || <span className="text-gray-400">None</span>}
                        </span>
                      </div>
                      <div className="mb-1 md:mb-0">
                        <span className="font-medium text-gray-600">Days:</span>{" "}
                        <span className="text-gray-800">
                          {(section.days ?? []).map((d) => d.name).join(", ") || <span className="text-gray-400">None</span>}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-600">Periods:</span>{" "}
                        <span className="text-gray-800">
                          {(section.periods ?? []).map((p) => p.number).join(", ") || <span className="text-gray-400">None</span>}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {showOptions === grade.id.toString() && (
                <div className="flex flex-wrap gap-3 mt-6">
                  <button
                    onClick={() => {
                      setEditingGrade(grade);
                      setShowOptions(null);
                      // Pre-fill form fields with the grade data
                      setGradeName(grade.name);
                      setSectionsData(grade.sections.map(sec => ({
                        id: sec.id,
                        name: sec.name,
                        subjects: (sec.subjects ?? []).map(s => ({ id: s.id, name: s.name })),
                        days: (sec.days ?? []).map(d => ({ id: d.id, name: d.name })),
                        periods: (sec.periods ?? []).map(p => ({ id: p.id, number: p.number }))
                      })));
                    }}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white font-semibold px-5 py-2 rounded-lg shadow transition-all duration-150"
                  >
                    Edit
                  </button>
                  <button
                    onClick={async () => { await handleDeleteGrade(grade.id); }}
                    className="bg-red-500 hover:bg-red-600 text-white font-semibold px-5 py-2 rounded-lg shadow transition-all duration-150"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setShowOptions(null)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold px-5 py-2 rounded-lg shadow transition-all duration-150"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
