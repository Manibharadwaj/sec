// components/StatCard.tsx
type StatCardProps = {
  title: string;
  value: string;
  color: string;
};

export default function StatCard({ title, value, color }: StatCardProps) {
  return (
    <div className={`rounded-xl text-white p-4 shadow-md ${color}`}>
      <h2 className="text-sm">{title}</h2>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}