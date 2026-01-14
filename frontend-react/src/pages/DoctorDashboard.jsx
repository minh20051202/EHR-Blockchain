import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../components/ui/Card";
import { AddRecordForm } from "../components/AddRecordForm";
import { AnalysisChat } from "../components/AnalysisChat";
import { FilePlus, Users, FileCheck, Activity } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const activityData = [
  { name: "Mon", records: 4 },
  { name: "Tue", records: 7 },
  { name: "Wed", records: 3 },
  { name: "Thu", records: 8 },
  { name: "Fri", records: 5 },
  { name: "Sat", records: 2 },
  { name: "Sun", records: 1 },
];

export default function DoctorDashboard() {
  // const [activeTab, setActiveTab] = useState("add"); // Removed tab logic

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome & Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Không gian bác sĩ
          </h1>
          <p className="text-slate-500 mt-1">
            Quản lý bệnh nhân và phân tích hồ sơ y tế một cách an toàn.
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-5 text-white shadow-lg shadow-indigo-500/20 col-span-1 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-indigo-100 text-sm font-medium">
              Hoạt động tuần
            </p>
            <h3 className="text-3xl font-bold mt-1">30</h3>
            <p className="text-xs text-indigo-200">Hồ sơ mới được thêm</p>
          </div>
          <div className="absolute right-0 bottom-0 h-24 w-24 opacity-20">
            <Activity className="h-full w-full" />
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Workspace Column */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-0 shadow-xl shadow-slate-200/50 bg-white ring-1 ring-slate-100">
            <CardHeader className="border-b border-slate-50 pb-4">
              <CardTitle className="flex justify-between items-center text-lg">
                Tạo hồ sơ y tế
                <div className="hidden lg:flex gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400"></span>
                  <span className="h-3 w-3 rounded-full bg-amber-400"></span>
                  <span className="h-3 w-3 rounded-full bg-green-400"></span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-6">
                <AddRecordForm onSuccess={() => alert("Đã thêm hồ sơ!")} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Panel Column */}
        <div className="hidden lg:block lg:col-span-4 space-y-6">
          {/* Analytics Chart */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4">
              Xu hướng hoạt động
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={activityData}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar dataKey="records" radius={[4, 4, 0, 0]}>
                    {activityData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index % 2 === 0 ? "#0891b2" : "#818cf8"}
                      />
                    ))}
                  </Bar>
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex flex-col items-center justify-center text-center">
              <div className="h-10 w-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                <Users className="h-5 w-5" />
              </div>
              <span className="text-2xl font-bold text-emerald-700">142</span>
              <span className="text-xs text-emerald-600 font-medium">
                Bệnh nhân
              </span>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col items-center justify-center text-center">
              <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2">
                <FileCheck className="h-5 w-5" />
              </div>
              <span className="text-2xl font-bold text-blue-700">85%</span>
              <span className="text-xs text-blue-600 font-medium">
                Độ hoàn thiện
              </span>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-indigo-900 rounded-2xl p-6 text-indigo-100 relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="font-bold text-white mb-2">Bạn có biết?</h4>
              <p className="text-sm opacity-80 leading-relaxed">
                Yêu cầu Phân Tích AI được mã hóa đầu cuối hoàn toàn. Chỉ LLM cục
                bộ xử lý dữ liệu đã giải mã.
              </p>
            </div>
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-indigo-500 rounded-full blur-2xl opacity-50"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
