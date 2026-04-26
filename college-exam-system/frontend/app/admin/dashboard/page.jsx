'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { adminAPI, examsAPI, studentsAPI, resultsAPI } from '../../../utils/api';
import { requireRole, ROLES } from '../../../utils/auth';
import { useRefresh } from '../../../../context/RefreshContext';

export default function AdminDashboard() {
  const { refreshKey } = useRefresh();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const pollRef = useRef(null);

  useEffect(() => {
    if (!requireRole(ROLES.ADMIN, { push: () => {} })) return;
    loadDashboard();

    // Poll every 30 seconds for admin dashboard
    pollRef.current = setInterval(loadDashboard, 30000);
    return () => clearInterval(pollRef.current);
  }, [refreshKey]);

  const loadDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard();
      if (response.data.status === 'success') {
        setStats(response.data.data);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><div className="text-gray-500 dark:text-gray-400">Loading...</div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">System overview and management</p>
          {lastUpdated && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Auto-refreshes every 30s • Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <button onClick={loadDashboard} className="btn-secondary flex items-center gap-2" title="Refresh">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm">Total Students</h3>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{stats?.stats?.students || 0}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm">Faculty Members</h3>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">{stats?.stats?.faculty || 0}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm">Upcoming Exams</h3>
          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{stats?.stats?.upcoming_exams || 0}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm">Pending Results</h3>
          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{stats?.stats?.pending_results || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/admin/students" className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 text-center text-gray-900 dark:text-white">
              Manage Students
            </Link>
            <Link href="/admin/faculty" className="bg-green-50 dark:bg-green-900/20 p-4 rounded hover:bg-green-100 dark:hover:bg-green-900/30 text-center text-gray-900 dark:text-white">
              Manage Faculty
            </Link>
            <Link href="/admin/schedule" className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded hover:bg-purple-100 dark:hover:bg-purple-900/30 text-center text-gray-900 dark:text-white">
              Schedule Exam
            </Link>
            <Link href="/admin/results" className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded hover:bg-orange-100 dark:hover:bg-orange-900/30 text-center text-gray-900 dark:text-white">
              Publish Results
            </Link>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Top Performers</h2>
          {stats?.top_students?.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">No data available</p>
          ) : (
            <div className="space-y-2">
              {stats?.top_students?.map((student, idx) => (
                <div key={idx} className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                  <span className="text-gray-900 dark:text-white">{student.name}</span>
                  <span className="font-semibold text-gray-900 dark:text-white">CGPA: {student.cgpa}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
