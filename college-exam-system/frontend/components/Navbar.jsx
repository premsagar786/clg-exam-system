'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authAPI } from '../utils/api';
import { clearAuthData, getUserFromStorage, hasRole, ROLES } from '../utils/auth';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    setUser(getUserFromStorage());
  }, []);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (e) {
      console.log('Logout error:', e);
    }
    clearAuthData();
    router.push('/auth/login');
  };

  if (!user) return null;

  const getRoleLabel = (role) => {
    const labels = {
      [ROLES.STUDENT]: 'Student',
      [ROLES.FACULTY]: 'Faculty',
      [ROLES.EXAMINER]: 'Examiner',
      [ROLES.ADMIN]: 'Admin',
      [ROLES.HOD]: 'HOD',
    };
    return labels[role] || role;
  };

  const getDashboardLink = () => {
    switch (user.role) {
      case ROLES.STUDENT: return '/student/dashboard';
      case ROLES.FACULTY:
      case ROLES.EXAMINER: return '/faculty/dashboard';
      case ROLES.ADMIN: return '/admin/dashboard';
      case ROLES.HOD: return '/hod/dashboard';
      default: return '/';
    }
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href={getDashboardLink()} className="font-bold text-xl">
            College Exam System
          </Link>

          <div className="flex items-center space-x-4">
            <span className="text-sm">
              {user.full_name} ({getRoleLabel(user.role)})
            </span>
            
            <button
              onClick={handleLogout}
              className="bg-blue-700 px-4 py-2 rounded hover:bg-blue-800 text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
