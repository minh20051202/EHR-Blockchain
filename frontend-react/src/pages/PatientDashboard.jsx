import React, { useEffect, useState } from "react";
import { patientAPI, session } from "../services/api";
import { RecordCard } from "../components/RecordCard";
import { AccessModal } from "../components/AccessModal";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import {
  Loader2,
  Plus,
  LayoutGrid,
  List,
  Activity,
  FileText,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Jan", systolic: 120, diastolic: 80 },
  { name: "Feb", systolic: 118, diastolic: 78 },
  { name: "Mar", systolic: 122, diastolic: 82 },
  { name: "Apr", systolic: 121, diastolic: 79 },
  { name: "May", systolic: 125, diastolic: 85 },
  { name: "Jun", systolic: 119, diastolic: 78 },
];

export default function PatientDashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isAccessModalOpen, setAccessModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const user = session.get();

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await patientAPI.getRecords(user.userId, user.userId);
      if (response.success) {
        setRecords(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch records:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Tổng quan sức khỏe
          </h1>
          <p className="text-slate-500 mt-1">
            Chào mừng trở lại, {user?.userId}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-cyan-50 text-cyan-600"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("timeline")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "timeline"
                  ? "bg-cyan-50 text-cyan-600"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <Button
            onClick={() => setAccessModalOpen(true)}
            className="shadow-lg shadow-cyan-500/20"
          >
            <Plus className="mr-2 h-4 w-4" /> Cấp quyền
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Tổng hồ sơ</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">
                {records.length}
              </h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <FileText className="h-6 w-6" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex justify-between items-start z-10 relative">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Điểm sức khỏe
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">
                92
                <span className="text-sm text-emerald-500 font-medium ml-2">
                  Tốt
                </span>
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Activity className="h-6 w-6" />
            </div>
          </div>
          <div className="h-16 w-full mt-2" style={{ minHeight: "64px" }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorWave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="systolic"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorWave)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Lần khám cuối
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                {records.length > 0
                  ? new Date(records[0].timestamp).toLocaleDateString()
                  : "N/A"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">Dr. SMITH</p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <Calendar className="h-6 w-6" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
        </div>
      </div>

      {/* Content Area */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <span className="w-1 h-6 bg-cyan-500 rounded-full inline-block"></span>
          Lịch sử y tế
        </h2>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-600" />
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
            <div className="mx-auto h-12 w-12 text-slate-300 mb-3">
              <FileText className="h-full w-full" />
            </div>
            <p className="text-slate-500">Chưa có hồ sơ y tế nào.</p>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {records.map((record) => (
              <div
                key={record.recordId}
                className={`${viewMode === "timeline" ? "flex gap-4" : ""}`}
              >
                {viewMode === "timeline" && (
                  <div className="flex flex-col items-center pt-2">
                    <div className="h-3 w-3 rounded-full bg-cyan-500 ring-4 ring-cyan-50"></div>
                    <div className="w-0.5 flex-1 bg-slate-200 mt-1"></div>
                  </div>
                )}
                <div className="flex-1">
                  <RecordCard
                    record={record}
                    onViewDetail={setSelectedRecord}
                    className={viewMode === "timeline" ? "mb-4" : ""}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Record Detail Modal */}
      <Modal
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        title="Chi tiết hồ sơ"
        className="max-w-2xl"
      >
        {selectedRecord && (
          <div className="space-y-6">
            <div className="bg-slate-900 rounded-xl overflow-hidden shadow-inner">
              <div className="px-4 py-2 bg-slate-800 text-slate-400 text-xs font-mono border-b border-slate-700 flex justify-between">
                <span>Xem trước JSON</span>
                <span>Tài nguyên FHIR</span>
              </div>
              <pre className="p-4 text-xs text-blue-300 font-mono overflow-auto max-h-64 custom-scrollbar">
                {JSON.stringify(selectedRecord.fhirData, null, 2)}
              </pre>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase">
                  Mã hồ sơ
                </span>
                <p className="font-medium text-slate-700 break-all">
                  {selectedRecord.recordId}
                </p>
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase">
                  Tạo bởi
                </span>
                <p className="font-medium text-slate-700">
                  {selectedRecord.doctorId}
                </p>
              </div>
              <div className="col-span-2">
                <span className="block text-xs font-semibold text-slate-400 uppercase">
                  IPFS CID
                </span>
                <div className="flex items-center gap-2 group cursor-pointer hover:bg-white p-1 rounded transition-colors -ml-1">
                  <p className="font-mono text-cyan-600 truncate flex-1">
                    {selectedRecord.ipfsCid}
                  </p>
                  <span className="text-xs text-slate-400 opacity-0 group-hover:opacity-100">
                    Nhấn để sao chép
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <AccessModal
        isOpen={isAccessModalOpen}
        onClose={() => setAccessModalOpen(false)}
      />
    </div>
  );
}
