'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminAPI, examsAPI, studentsAPI, resultsAPI } from '../../../utils/api';
import { requireRole, ROLES } from '../../../utils/auth';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requireRole(ROLES.ADMIN, { push: () => {} })) return;
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard();
      if (response.data.status === 'success') {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><div className="text-gray-500">Loading...</div></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Students</h3>
          <p className="text-3xl font-bold text-blue-600">{stats?.stats?.students || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Faculty Members</h3>
          <p className="text-3xl font-bold text-green-600">{stats?.stats?.faculty || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Upcoming Exams</h3>
          <p className="text-3xl font-bold text-purple-600">{stats?.stats?.upcoming_exams || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Pending Results</h3>
          <p className="text-3xl font-bold text-orange-600">{stats?.stats?.pending_results || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/admin/students" className="bg-blue-50 p-4 rounded hover:bg-blue-100 text-center">
              Manage Students
            </Link>
            <Link href="/admin/faculty" className="bg-green-50 p-4 rounded hover:bg-green-100 text-center">
              Manage Faculty
            </Link>
            <Link href="/admin/schedule" className="bg-purple-50 p-4 rounded hover:bg-purple-100 text-center">
              Schedule Exam
            </Link>
            <Link href="/admin/results" className="bg-orange-50 p-4 rounded hover:bg-orange-100 text-center">
              Publish Results
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Top Performers</h2>
          {stats?.top_students?.length === 0 ? (
            <p className="text-gray-500">No data available</p>
          ) : (
            <div className="space-y-2">
              {stats?.top_students?.map((student, idx) => (
                <div key={idx} className="flex justify-between items-center border-b pb-2">
                  <span>{student.name}</span>
                  <span className="font-semibold">CGPA: {student.cgpa}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
