import React, { useState } from "react";
import { Navbar } from "./ui/Navbar";
import { Footer } from "./ui/Footer";
import { Outlet } from "react-router-dom";
import { Modal } from "./ui/Modal";
import { LoginForm } from "./auth/LoginForm";
import { RegisterForm } from "./auth/RegisterForm";

export function Layout() {
  const [isLoginOpen, setLoginOpen] = useState(false);
  const [isRegisterOpen, setRegisterOpen] = useState(false);
  const [defaultRole, setDefaultRole] = useState("patient");

  const openLogin = (role = "patient") => {
    setDefaultRole(typeof role === "string" ? role : "patient");
    setLoginOpen(true);
  };

  const openRegister = () => setRegisterOpen(true);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 selection:bg-cyan-100 selection:text-cyan-900">
      <Navbar onLoginClick={() => openLogin()} onRegisterClick={openRegister} />
      <main className="flex-1 pt-16">
        {/* pt-16 to account for fixed navbar */}
        <Outlet context={{ openLogin, openRegister }} />
      </main>
      <Footer />

      <Modal
        isOpen={isLoginOpen}
        onClose={() => setLoginOpen(false)}
        title="Chào mừng trở lại"
        className="backdrop-blur-xl bg-white/90 border-white/20 shadow-2xl"
      >
        <LoginForm
          defaultRole={defaultRole}
          onSuccess={() => setLoginOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setRegisterOpen(false)}
        title="Đăng ký tài khoản bệnh nhân"
      >
        <RegisterForm
          onSuccess={() => setRegisterOpen(false)}
          switchToLogin={() => {
            setRegisterOpen(false);
            setTimeout(() => {
              openLogin("patient");
            }, 300);
          }}
        />
      </Modal>
    </div>
  );
}
