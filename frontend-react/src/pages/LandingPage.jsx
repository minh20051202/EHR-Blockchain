import React from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Activity,
  Lock,
  Database,
  Globe,
  Zap,
  TrendingUp,
  Users,
  ArrowRight,
} from "lucide-react";
import { Button } from "../components/ui/Button";

export default function LandingPage() {
  const { openLogin } = useOutletContext();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-24 pb-32">
        <div className="absolute top-0 left-1/2 -ml-[40rem] w-[80rem] h-[40rem] rounded-full bg-gradient-to-tr from-cyan-100 to-blue-50 blur-3xl opacity-50 -z-10 animate-pulse"></div>

        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-sm font-semibold mb-6 border border-cyan-100">
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
                v2.0 Hiện đã có mặt
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
                Dữ liệu y tế <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">
                  Được tái tạo
                </span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-xl">
                Trải nghiệm tương lai của hồ sơ y tế. Được bảo mật bởi HEAD
                Hyperledger Fabric, hỗ trợ bởi AI, và thiết kế cho con người.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={() => openLogin("patient")}>
                  Cổng bệnh nhân <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => openLogin("doctor")}
                >
                  Truy cập bác sĩ
                </Button>
              </div>

              <div className="mt-8 flex items-center gap-4 text-sm text-slate-500">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-xs font-bold text-slate-600"
                    >
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <span>Được tin dùng bởi hơn 10k bệnh nhân</span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Abstract Dashboard Mockup */}
              <div className="relative z-10 bg-white rounded-2xl shadow-2xl shadow-blue-900/10 border border-slate-100 p-2 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="bg-slate-50 rounded-xl overflow-hidden border border-slate-200">
                  <div className="h-6 bg-slate-100 border-b border-slate-200 flex items-center px-4 gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="p-6 grid gap-6">
                    <div className="flex justify-between items-center">
                      <div className="w-32 h-8 bg-slate-200 rounded animate-pulse"></div>
                      <div className="w-10 h-10 bg-cyan-100 rounded-full"></div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="h-24 bg-white rounded-lg border border-slate-100 shadow-sm p-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded mb-2"></div>
                        <div className="w-16 h-4 bg-slate-200 rounded"></div>
                      </div>
                      <div className="h-24 bg-white rounded-lg border border-slate-100 shadow-sm p-3">
                        <div className="w-8 h-8 bg-blue-100 rounded mb-2"></div>
                        <div className="w-16 h-4 bg-slate-200 rounded"></div>
                      </div>
                      <div className="h-24 bg-white rounded-lg border border-slate-100 shadow-sm p-3">
                        <div className="w-8 h-8 bg-violet-100 rounded mb-2"></div>
                        <div className="w-16 h-4 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                    <div className="h-32 bg-slate-100 rounded-lg"></div>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-400/20 rounded-full blur-2xl"></div>
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-slate-100 bg-slate-50/50">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                99.9%
              </div>
              <div className="text-sm font-medium text-slate-500">
                Thời gian hoạt động
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                0.00s
              </div>
              <div className="text-sm font-medium text-slate-500">
                Độ trễ dữ liệu
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                AES-256
              </div>
              <div className="text-sm font-medium text-slate-500">
                Chuẩn mã hóa
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 mb-1">100%</div>
              <div className="text-sm font-medium text-slate-500">
                Kiểm soát người dùng
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Bảo mật cấp doanh nghiệp
            </h2>
            <p className="text-slate-600">
              Xây dựng trên Hyperledger Fabric, đảm bảo dữ liệu y tế của bạn
              luôn bất biến, có thể truy xuất nguồn gốc và an toàn.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ShieldCheck,
                color: "text-emerald-600",
                bg: "bg-emerald-50",
                title: "Hồ sơ bất biến",
                desc: "Một khi được ghi vào blockchain, hồ sơ không thể bị thay đổi hoặc xóa bởi bất kỳ ai.",
              },
              {
                icon: Lock,
                color: "text-blue-600",
                bg: "bg-blue-50",
                title: "Truy cập chi tiết",
                desc: "Bệnh nhân có toàn quyền kiểm soát. Cấp hoặc thu hồi quyền truy cập bác sĩ chỉ với một cú nhấp chuột.",
              },
              {
                icon: Activity,
                color: "text-violet-600",
                bg: "bg-violet-50",
                title: "Kiểm toán thời gian thực",
                desc: "Mọi lượt xem và cập nhật đều được ghi lại trên sổ cái để đảm bảo tính minh bạch hoàn toàn.",
              },
              {
                icon: Database,
                color: "text-amber-600",
                bg: "bg-amber-50",
                title: "Lưu trữ IPFS",
                desc: "Các tập dữ liệu lớn được mã hóa và lưu trữ off-chain trên IPFS, giữ cho sổ cái luôn nhẹ nhàng.",
              },
              {
                icon: Zap,
                color: "text-cyan-600",
                bg: "bg-cyan-50",
                title: "Phân tích AI",
                desc: "Tích hợp LLM cục bộ để phân tích lịch sử bệnh nhân mà không để dữ liệu rời khỏi vùng an toàn.",
              },
              {
                icon: Globe,
                color: "text-indigo-600",
                bg: "bg-indigo-50",
                title: "Tương tác liên thông",
                desc: "Định dạng dữ liệu FHIR chuẩn hóa đảm bảo khả năng tương thích giữa các hệ thống chăm sóc sức khỏe.",
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="p-8 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-xl transition-all"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="mb-8">
              <TrendingUp className="h-12 w-12 text-cyan-400 mx-auto" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-8">
              "Nền tảng này đã thay đổi hoàn toàn cách chúng tôi quản lý dữ liệu
              bệnh nhân. Tốc độ và bảo mật là chưa từng có."
            </h2>
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center">
                <Users className="h-6 w-6" />
              </div>
              <div className="text-left">
                <div className="font-bold">Bác sĩ Tran Thi Lan</div>
                <div className="text-slate-400 text-sm">
                  Trưởng Khoa Nội, Bệnh Viện Đa Khoa
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-cyan-600">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-bold mb-6">
            Sẵn sàng bảo vệ dữ liệu sức khỏe của bạn?
          </h2>
          <div className="flex justify-center gap-4">
            <button
              className="bg-white text-cyan-600 px-8 py-3 rounded-xl font-bold hover:bg-cyan-50 transition-colors shadow-lg"
              onClick={() => openLogin("patient")}
            >
              Bắt đầu ngay
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
