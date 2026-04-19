'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { examsAPI, resultsAPI, attendanceAPI, notificationsAPI } from '../../../utils/api';
import { getUserFromStorage, requireRole, ROLES } from '../../../utils/auth';

export default function StudentDashboard() {
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requireRole(ROLES.STUDENT, { push: () => {} })) return;
    
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [examsRes, resultsRes, notifRes] = await Promise.all([
        examsAPI.getUpcoming(),
        resultsAPI.getAll(),
        notificationsAPI.getAll(true)
      ]);

      if (examsRes.data.status === 'success') {
        setUpcomingExams(examsRes.data.data.slice(0, 5));
      }
      if (resultsRes.data.status === 'success') {
        setRecentResults(resultsRes.data.data.slice(0, 5));
      }
      if (notifRes.data.status === 'success') {
        setNotifications(notifRes.data.data.notifications.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', { 
      day: 'numeric', month: 'short', year: 'numeric' 
    });
  };

  if (loading) {
    return <div className="flex justify-center p-8"><div className="text-gray-500">Loading...</div></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Student Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Upcoming Exams</h3>
          <p className="text-3xl font-bold text-blue-600">{upcomingExams.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Notifications</h3>
          <p className="text-3xl font-bold text-green-600">{notifications.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Recent Results</h3>
          <p className="text-3xl font-bold text-purple-600">{recentResults.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Upcoming Exams</h2>
          {upcomingExams.length === 0 ? (
            <p className="text-gray-500">No upcoming exams</p>
          ) : (
            <div className="space-y-3">
              {upcomingExams.map((exam) => (
                <div key={exam.exam_id} className="border-b pb-3">
                  <div className="font-medium">{exam.exam_name}</div>
                  <div className="text-sm text-gray-600">
                    {exam.subject_name} | {formatDate(exam.exam_date)} | {exam.start_time}
                  </div>
                  <Link 
                    href={`/student/exam/${exam.exam_id}`}
                    className="text-blue-600 text-sm hover:underline mt-1 inline-block"
                  >
                    Take Exam →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Results</h2>
          {recentResults.length === 0 ? (
            <p className="text-gray-500">No results available</p>
          ) : (
            <div className="space-y-3">
              {recentResults.map((result) => (
                <div key={result.result_id} className="border-b pb-3">
                  <div className="font-medium">{result.exam_name}</div>
                  <div className="text-sm text-gray-600">
                    {result.subject_name} | Grade: {result.grade_letter}
                  </div>
                  <div className="text-sm">
                    Marks: {result.marks_obtained}/{result.total_marks} 
                    <span className={`ml-2 ${result.pass_fail === 'PASS' ? 'text-green-600' : 'text-red-600'}`}>
                      ({result.pass_fail})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/student/results" className="text-blue-600 text-sm hover:underline mt-2 inline-block">
            View All Results →
          </Link>
        </div>
      </div>
    </div>
  );
}
