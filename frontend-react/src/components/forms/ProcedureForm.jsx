import React, { useEffect } from "react";
import { Input } from "../ui/Input";

export function ProcedureForm({ data, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  useEffect(() => {
    if (!data.status) handleChange("status", "completed");
    if (!data.category) handleChange("category", "surgical");
    if (!data.performedDateTime)
      handleChange("performedDateTime", new Date().toISOString().slice(0, 16));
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
            value={data.status || "completed"}
            onChange={(e) => handleChange("status", e.target.value)}
          >
            <option value="completed">Hoàn thành</option>
            <option value="in-progress">Đang thực hiện</option>
            <option value="not-done">Không thực hiện</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Danh mục</label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
            value={data.category || "surgical"}
            onChange={(e) => handleChange("category", e.target.value)}
          >
            <option value="surgical">Phẫu thuật</option>
            <option value="diagnostic">Chẩn đoán</option>
            <option value="therapeutic">Điều trị</option>
            <option value="counseling">Tư vấn</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">
          Tên thủ thuật
        </label>
        <Input
          placeholder="Ví dụ: Cắt ruột thừa"
          value={data.procedureName || ""}
          onChange={(e) => handleChange("procedureName", e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Mã SNOMED/CPT
          </label>
          <Input
            placeholder="Ví dụ: 80146002"
            value={data.procedureCode || ""}
            onChange={(e) => handleChange("procedureCode", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Thực hiện lúc
          </label>
          <Input
            type="datetime-local"
            value={data.performedDateTime || ""}
            onChange={(e) => handleChange("performedDateTime", e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Vị trí cơ thể
          </label>
          <Input
            placeholder="Ví dụ: Bụng dưới bên phải"
            value={data.bodySite || ""}
            onChange={(e) => handleChange("bodySite", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Người thực hiện
          </label>
          <Input
            placeholder="Ví dụ: Dr. Smith"
            value={data.performer || ""}
            onChange={(e) => handleChange("performer", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Kết quả</label>
        <select
          className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
          value={data.outcome || ""}
          onChange={(e) => handleChange("outcome", e.target.value)}
        >
          <option value="">Chọn kết quả...</option>
          <option value="successful">Thành công</option>
          <option value="unsuccessful">Thất bại</option>
          <option value="partially-successful">Thành công một phần</option>
        </select>
      </div>
    </div>
  );
}
