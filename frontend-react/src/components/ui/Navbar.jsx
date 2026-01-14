import React, { useEffect, useState } from "react";
import { Button } from "./Button";
import { session } from "../../services/api";
import { Hospital, LogOut, User, Menu, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import { AnimatePresence, motion } from "framer-motion";

export function Navbar({ onLoginClick, onRegisterClick }) {
  const [user, setUser] = useState(session.get());
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    session.clear();
    setUser(null);
    navigate("/");
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentUser = session.get();
      if (JSON.stringify(currentUser) !== JSON.stringify(user)) {
        setUser(currentUser);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [user]);

  const isHome = location.pathname === "/";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled || !isHome
            ? "bg-white/80 backdrop-blur-md border-b border-slate-200/50 py-3 shadow-sm"
            : "bg-transparent py-5"
        )}
      >
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30">
                <Hospital className="h-6 w-6" />
              </div>
              <span
                className={cn(
                  "text-xl font-bold tracking-tight",
                  scrolled || !isHome ? "text-slate-900" : "text-slate-900"
                )}
              >
                EHR<span className="text-cyan-600">Chain</span>
              </span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              <a
                href="#"
                className="text-sm font-medium text-slate-600 hover:text-cyan-600 transition-colors"
              >
                Tính năng
              </a>
              <a
                href="#"
                className="text-sm font-medium text-slate-600 hover:text-cyan-600 transition-colors"
              >
                Bảo mật
              </a>
              <a
                href="#"
                className="text-sm font-medium text-slate-600 hover:text-cyan-600 transition-colors"
              >
                Giới thiệu
              </a>

              <div className="w-px h-6 bg-slate-200 mx-2"></div>

              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${
                        user.role === "doctor"
                          ? "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20"
                          : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                      }`}
                    >
                      {user.role}
                    </span>
                    <span className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" /> {user.userId}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="text-slate-500 hover:text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Button variant="ghost" onClick={onLoginClick}>
                    Đăng nhập
                  </Button>
                  <Button onClick={onRegisterClick}>Bắt đầu ngay</Button>
                </div>
              )}
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-6 w-6 text-slate-600" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            className="fixed inset-0 z-[60] bg-white p-6 md:hidden"
          >
            <div className="flex items-center justify-between mb-8">
              <span className="text-xl font-bold">Danh mục</span>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <a href="#" className="text-lg font-medium">
                Tính năng
              </a>
              <a href="#" className="text-lg font-medium">
                Bảo mật
              </a>
              <Button
                className="w-full justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLoginClick();
                }}
              >
                Đăng nhập
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
