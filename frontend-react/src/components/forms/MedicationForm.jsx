import React, { useEffect } from "react";
import { Input } from "../ui/Input";

export function MedicationForm({ data, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  useEffect(() => {
    if (!data.status) handleChange("status", "active");
    if (!data.intent) handleChange("intent", "order");
    if (!data.priority) handleChange("priority", "routine");
    if (!data.authoredOn)
      handleChange("authoredOn", new Date().toISOString().slice(0, 10)); // Date only
  }, []);

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Trạng thái
          </label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
            value={data.status || "active"}
            onChange={(e) => handleChange("status", e.target.value)}
          >
            <option value="active">Hoạt động</option>
            <option value="completed">Hoàn thành</option>
            <option value="cancelled">Đã hủy</option>
            <option value="on-hold">Tạm hoãn</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Mục đích</label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
            value={data.intent || "order"}
            onChange={(e) => handleChange("intent", e.target.value)}
          >
            <option value="order">Y lệnh</option>
            <option value="plan">Kế hoạch</option>
            <option value="proposal">Đề xuất</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Tên thuốc</label>
        <Input
          placeholder="Ví dụ: Amoxicillin 500mg"
          value={data.medicationName || ""}
          onChange={(e) => handleChange("medicationName", e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Mã RxNorm/ATC
          </label>
          <Input
            placeholder="Ví dụ: A10BA02"
            value={data.medicationCode || ""}
            onChange={(e) => handleChange("medicationCode", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Mức độ ưu tiên
          </label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
            value={data.priority || "routine"}
            onChange={(e) => handleChange("priority", e.target.value)}
          >
            <option value="routine">Thường quy</option>
            <option value="urgent">Khẩn cấp</option>
            <option value="asap">Càng sớm càng tốt</option>
            <option value="stat">Ngay lập tức (STAT)</option>
          </select>
        </div>
      </div>

      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
        <label className="text-sm font-semibold text-slate-700">
          Hướng dẫn liều lượng
        </label>

        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-500">
            Hướng dẫn đầy đủ
          </label>
          <Input
            placeholder="Ví dụ: Uống 1 viên qua đường miệng 2 lần mỗi ngày trong 7 ngày"
            value={data.dosageText || ""}
            onChange={(e) => handleChange("dosageText", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">
              Đường dùng
            </label>
            <select
              className="w-full rounded-xl border border-slate-200 p-2 text-sm bg-white"
              value={data.route || "oral"}
              onChange={(e) => handleChange("route", e.target.value)}
            >
              <option value="oral">Uống</option>
              <option value="iv">Tiêm tĩnh mạch</option>
              <option value="im">Tiêm bắp</option>
              <option value="sc">Tiêm dưới da</option>
              <option value="topical">Bôi ngoài da</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">
              Lần/ngày
            </label>
            <Input
              type="number"
              placeholder="2"
              value={data.frequency || ""}
              onChange={(e) => handleChange("frequency", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Liều</label>
            <Input
              placeholder="500mg"
              value={data.doseQuantity || ""}
              onChange={(e) => handleChange("doseQuantity", e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Lý do</label>
        <Input
          placeholder="Ví dụ: Nhiễm khuẩn"
          value={data.reason || ""}
          onChange={(e) => handleChange("reason", e.target.value)}
        />
      </div>
    </div>
  );
}
