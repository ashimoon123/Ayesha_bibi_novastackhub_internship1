import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Bookmark,
  TrendingUp,
  Award,
  UserCheck,
  PlusCircle,
  HelpCircle,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose, onOpenUpload }) => {
  const { user, userStats } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Video Library', path: '/library', icon: Compass },
    { name: 'Smart Notes', path: '/notes', icon: Bookmark },
    { name: 'Learning Progress', path: '/progress', icon: TrendingUp },
    { name: 'Interactive Quizzes', path: '/quizzes', icon: Award },
    { name: 'Student Profile', path: '/profile', icon: UserCheck }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 z-30 flex flex-col justify-between p-4 transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Quick Upload Action */}
          <button
            onClick={() => {
              if (onClose) onClose();
              onOpenUpload();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Upload Lecture</span>
          </button>

          {/* Navigation Items */}
          <nav className="space-y-1">
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Menu
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200/60 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Student Card & University Badge */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="bg-gradient-to-br from-blue-50 via-indigo-50/50 to-purple-50 p-3.5 rounded-2xl border border-blue-100/80">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1 rounded-lg bg-blue-600 text-white">
                <GraduationCap className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800">
                {user?.university || 'Nova University'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 truncate">
              {user?.department || 'Computer Science'}
            </p>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 border-t border-blue-100/60 pt-2">
              <span>Completed</span>
              <span className="font-bold text-blue-700">
                {userStats?.completedCount || 0} Lectures
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
