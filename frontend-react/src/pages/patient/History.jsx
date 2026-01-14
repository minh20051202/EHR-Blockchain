import React from "react";
import { RecordList } from "../../components/patient/RecordList";
import { History as HistoryIcon } from "lucide-react";

export default function History() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Lịch sử y tế</h1>
        <p className="text-slate-500 mt-1">
          Dòng thời gian hoàn chỉnh của hồ sơ y tế.
        </p>
      </div>
      <RecordList
        title="Tất cả hồ sơ"
        filterType={null}
        emptyMessage="Không tìm thấy lịch sử y tế."
        emptyIcon={HistoryIcon}
      />
    </div>
  );
}
