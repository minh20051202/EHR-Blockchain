import React, { useEffect, useState } from "react";
import { patientAPI, session } from "../../services/api";
import { RecordCard } from "../RecordCard";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { Loader2, FileText, Filter, RefreshCw } from "lucide-react";

export function RecordList({
  title,
  filterType, // 'Condition', 'MedicationRequest', 'Observation', 'Procedure', or null (all)
  emptyMessage = "No records found.",
  emptyIcon = FileText,
}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const user = session.get();

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const response = await patientAPI.getRecords(user.userId, user.userId);
      if (response.success) {
        let filtered = response.data;
        if (filterType) {
          filtered = filtered.filter(
            (r) => r.fhirData?.resourceType === filterType
          );
        }
        setRecords(filtered);
      }
    } catch (error) {
      console.error("Failed to fetch records:", error);
    } finally {
      setLoading(false);
    }
  };

  const EmptyIcon = emptyIcon;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          {title}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={fetchRecords}
          disabled={loading}
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Làm mới
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-600" />
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
          <div className="mx-auto h-12 w-12 text-slate-300 mb-3 flex items-center justify-center">
            <EmptyIcon className="h-8 w-8" />
          </div>
          <p className="text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {records.map((record) => (
            <RecordCard
              key={record.recordId}
              record={record}
              onViewDetail={setSelectedRecord}
            />
          ))}
        </div>
      )}

      {/* Detail Modal */}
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
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
