'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

export default function SignupPage() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT',
    name: '',
    phone: '',
    gradeId: '',
    sectionId: '',
    roll: '',
    subject: '',
    parent: '',
  });

  const [grades, setGrades] = useState<
    { id: number; name: string; sections: { id: number; name: string }[] }[]
  >([]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    // fetch grades/sections on mount
    fetch('/api/admin/metadata?type=grades')
      .then((res) => res.json())
      .then((data) => {
        console.log("Grades API response:", data);
        // Handle both array and { grades: [...] } shapes
        const gradesData = Array.isArray(data) ? data : data.grades || [];
        setGrades(gradesData);
      })
      .catch((err) => {
        console.error("Failed to fetch grades:", err);
        setGrades([]);
      });
  }, []);

  const handleSubmit = async () => {
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    // Construct payload conditionally based on role
    let payload: any = {
      email: form.email,
      password: form.password,
      role: form.role,
      name: form.name,
      phone: form.phone,
    };

    if (form.role === 'STUDENT') {
      payload.sectionId = form.sectionId;
      payload.roll = form.roll;
      payload.parent = form.parent;
      payload.createdByAdmin = true;
    } else if (form.role === 'TEACHER') {
      payload.subject = form.subject;
    }

    // No password hashing here; password sent as plaintext for backend to hash
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    alert(data.message || data.error);
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-blue-50 to-purple-100 flex items-center justify-center px-4 text-black">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl p-8 md:p-10">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-8">
          Create an Account
        </h1>

        <div className="grid gap-5">
          <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />

          <Input
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={handleChange}
            icon={showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            onIconClick={() => setShowPassword(!showPassword)}
          />

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type={showConfirm ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={handleChange}
            icon={showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            onIconClick={() => setShowConfirm(!showConfirm)}
          />

          <div>
            <label className="block mb-1 text-sm font-medium">Role</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="STUDENT">Student</option>
              <option value="TEACHER">Teacher</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <Input label="Full Name" name="name" value={form.name} onChange={handleChange} />
          <Input label="Phone Number" name="phone" value={form.phone} onChange={handleChange} />

          {/* STUDENT FIELDS */}
          {form.role === 'STUDENT' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block mb-1 text-sm font-medium">Grade</label>
                  <select
                    name="gradeId"
                    value={form.gradeId}
                    onChange={(e) => {
                      setForm({
                        ...form,
                        gradeId: e.target.value,
                        sectionId: '', // reset section when grade changes
                      });
                    }}
                    className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Grade</option>
                    {grades.map((g) => (
                      <option key={g.id} value={g.id.toString()}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium">Section</label>
                  <select
                    name="sectionId"
                    value={form.sectionId}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!form.gradeId}
                  >
                    <option value="">Select Section</option>
                    {grades
                      .find((g) => g.id.toString() === form.gradeId)?.sections
                      ?.map((s) => (
                        <option key={s.id} value={s.id.toString()}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>
                <Input label="Roll No" name="roll" value={form.roll} onChange={handleChange} />
              </div>
              <Input label="Parent Name" name="parent" value={form.parent} onChange={handleChange} />
            </>
          )}

          {/* TEACHER FIELDS */}
          {form.role === 'TEACHER' && (
            <Input label="Subject" name="subject" value={form.subject} onChange={handleChange} />
          )}

          <button
            onClick={handleSubmit}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition duration-300"
          >
            Create Account
          </button>

          <p className="text-sm text-center text-gray-600 mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-blue-600 font-medium hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ✅ Reusable Input component with optional icon
function Input({
  label,
  name,
  value,
  onChange,
  type = 'text',
  icon,
  onIconClick,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  icon?: React.ReactNode;
  onIconClick?: () => void;
}) {
  return (
    <div className="relative">
      <label className="block mb-1 text-sm font-medium">{label}</label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={label}
        className="w-full px-4 py-3 pr-10 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {icon && (
        <button
          type="button"
          className="absolute right-3 top-[3.2rem] transform -translate-y-1/2 text-gray-500"
          onClick={onIconClick}
        >
          {icon}
        </button>
      )}
    </div>
  );
}