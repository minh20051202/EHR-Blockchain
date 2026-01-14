import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Hospital,
  LayoutDashboard,
  FileText,
  Users,
  Settings,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { session } from "../services/api";
import { Button } from "./ui/Button";

export function SidebarLayout() {
  const [user, setUser] = useState(session.get());
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!session.isLoggedIn()) {
      navigate("/");
    }
  }, [navigate]);

  const handleLogout = () => {
    session.clear();
    navigate("/");
  };

  const navItems =
    user?.role === "doctor"
      ? [
          {
            label: "Không gian làm việc",
            icon: LayoutDashboard,
            path: "/doctor",
          },
          { label: "Thống kê", icon: FileText, path: "/doctor/analytics" },
        ]
      : [
          { label: "Tổng quan", icon: LayoutDashboard, path: "/patient" },
          { label: "Lịch sử", icon: FileText, path: "/patient/history" },
        ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 280 }}
        className="hidden md:flex flex-col bg-white border-r border-slate-200 shadow-sm relative z-20"
      >
        <div className="p-6 flex items-center gap-3 h-20">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 flex-shrink-0">
            <Hospital className="h-6 w-6" />
          </div>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold tracking-tight text-slate-900 truncate"
            >
              EHR<span className="text-cyan-600">Chain</span>
            </motion.span>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-cyan-50 text-cyan-700 font-semibold"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon
                  className={`h-5 w-5 flex-shrink-0 ${
                    isActive
                      ? "text-cyan-600"
                      : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <button
            className="flex items-center gap-3 w-full p-3 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors group"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5 flex-shrink-0 group-hover:text-red-600" />
            {!collapsed && <span className="truncate">Đăng xuất</span>}
          </button>
          <button
            className="absolute -right-3 top-1/2 transform -translate-y-1/2 bg-white border border-slate-200 rounded-full p-1.5 shadow-md text-slate-400 hover:text-cyan-600 z-50 hidden md:block"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <ChevronRight className="h-3 w-3" />
            ) : (
              <ChevronLeft className="h-3 w-3" />
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200/50 h-20 flex items-center justify-between px-6 lg:px-8 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 -ml-2 text-slate-500"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
            <h2 className="text-lg font-semibold text-slate-800 capitalize">
              {user?.role === "doctor" ? "Thư viện lâm sàng" : "Cổng bệnh nhân"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm kiếm..."
                className="pl-9 pr-4 py-2 rounded-full border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 w-64 transition-all focus:w-80"
              />
            </div>
            <button className="p-2 text-slate-400 hover:text-cyan-600 relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs ring-2 ring-white shadow-md">
              {user?.userId?.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <motion.main
          className="flex-1 overflow-x-hidden overflow-y-auto p-6 lg:p-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Outlet />
        </motion.main>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              className="fixed inset-y-0 left-0 w-64 bg-white z-50 md:hidden shadow-xl"
            >
              <div className="p-6 flex justify-between items-center border-b border-slate-100">
                <span className="font-bold text-lg">Menu</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      navigate(item.path);
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-slate-50 text-slate-600 justify-start"
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </button>
                ))}
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-slate-50 text-red-600 justify-start mt-4 border-t border-slate-100"
                >
                  <LogOut className="h-5 w-5" />
                  Đăng xuất
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
