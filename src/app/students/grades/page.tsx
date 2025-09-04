'use client';

const gradesData = [
  { subject: "Mathematics", grade: "A", remarks: "Excellent" },
  { subject: "Science", grade: "B+", remarks: "Good effort" },
  { subject: "History", grade: "A-", remarks: "Well prepared" },
  { subject: "English", grade: "B", remarks: "Needs improvement" },
];

export default function GradesPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold mb-4">Student Grades</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gradesData.map((grade, index) => (
          <div
            key={index}
            className="rounded-2xl border bg-white shadow-md p-4 space-y-2"
          >
            <h2 className="text-xl font-semibold">{grade.subject}</h2>
            <span className="inline-block border rounded-full px-3 py-1 text-lg font-medium bg-gray-50 text-gray-800">
              {grade.grade}
            </span>
            <p className="text-gray-500">{grade.remarks}</p>
          </div>
        ))}
      </div>
    </div>
  );
}