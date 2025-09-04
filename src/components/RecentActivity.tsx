// components/RecentActivity.tsx
export default function RecentActivity() {
  const activities = [
    "Admitted student: Rajesh Kumar",
    "Scheduled PTM for Class 8B",
    "Teacher login: Mrs. Sharma",
    "Attendance marked for Class 12A",
  ];

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm">
      <h2 className="text-lg font-semibold mb-2">Recent Activities</h2>
      <ul className="space-y-2 text-gray-700">
        {activities.map((activity, index) => (
          <li key={index} className="border-b pb-2 last:border-none">
            {activity}
          </li>
        ))}
      </ul>
    </div>
  );
}