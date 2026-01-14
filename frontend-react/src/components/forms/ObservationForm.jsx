import React, { useState, useEffect } from "react";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function ObservationForm({ data, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  const [valueType, setValueType] = useState("simple");

  // Initialize defaults if empty
  useEffect(() => {
    if (!data.status) handleChange("status", "final");
    if (!data.category) handleChange("category", "vital-signs");
    if (!data.effectiveDateTime)
      handleChange("effectiveDateTime", new Date().toISOString().slice(0, 16));
  }, []);

  const handleComponentChange = (index, field, val) => {
    const newComponents = [...(data.components || [])];
    if (!newComponents[index]) newComponents[index] = {};
    newComponents[index][field] = val;
    handleChange("components", newComponents);
  };

  const addComponent = () => {
    handleChange("components", [
      ...(data.components || []),
      { name: "", value: "", unit: "" },
    ]);
  };

  const removeComponent = (index) => {
    const newComponents = [...(data.components || [])];
    newComponents.splice(index, 1);
    handleChange("components", newComponents);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Trạng thái
          </label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none transition-all"
            value={data.status || "final"}
            onChange={(e) => handleChange("status", e.target.value)}
          >
            <option value="final">Chính thức</option>
            <option value="preliminary">Sơ bộ</option>
            <option value="registered">Đã đăng ký</option>
            <option value="amended">Đã sửa đổi</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Danh mục</label>
          <select
            className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none transition-all"
            value={data.category || "vital-signs"}
            onChange={(e) => handleChange("category", e.target.value)}
          >
            <option value="vital-signs">Dấu hiệu sinh tồn</option>
            <option value="laboratory">Xét nghiệm</option>
            <option value="exam">Khám</option>
            <option value="imaging">Chẩn đoán hình ảnh</option>
            <option value="procedure">Thủ thuật</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">
          Tên/mã chỉ số
        </label>
        <Input
          placeholder="Ví dụ: Huyết áp, Glucose"
          value={data.codeText || ""}
          onChange={(e) => handleChange("codeText", e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Mã LOINC/SNOMED
          </label>
          <Input
            placeholder="Ví dụ: 85354-9"
            value={data.codeCode || ""}
            onChange={(e) => handleChange("codeCode", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Đo lúc</label>
          <Input
            type="datetime-local"
            value={data.effectiveDateTime || ""}
            onChange={(e) => handleChange("effectiveDateTime", e.target.value)}
          />
        </div>
      </div>

      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-700">
            Giá trị kết quả
          </label>
          <select
            className="rounded-lg border border-slate-200 p-1.5 text-xs bg-white"
            value={valueType}
            onChange={(e) => setValueType(e.target.value)}
          >
            <option value="simple">Giá trị đơn</option>
            <option value="component">Thành phần</option>
            <option value="string">Chuỗi ký tự</option>
            <option value="boolean">Đúng/sai</option>
          </select>
        </div>

        {valueType === "simple" && (
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              step="any"
              placeholder="Giá trị (Ví dụ: 120)"
              value={data.valueQuantity || ""}
              onChange={(e) => handleChange("valueQuantity", e.target.value)}
            />
            <Input
              placeholder="Đơn vị (Ví dụ: mmHg)"
              value={data.valueUnit || ""}
              onChange={(e) => handleChange("valueUnit", e.target.value)}
            />
          </div>
        )}

        {valueType === "component" && (
          <div className="space-y-3">
            {data.components?.map((comp, idx) => (
              <div key={idx} className="flex gap-2 items-end">
                <div className="flex-1">
                  <Input
                    placeholder="Tên (Ví dụ: Tâm thu)"
                    value={comp.name}
                    onChange={(e) =>
                      handleComponentChange(idx, "name", e.target.value)
                    }
                    className="text-xs h-9"
                  />
                </div>
                <div className="w-20">
                  <Input
                    placeholder="Giá trị"
                    type="number"
                    value={comp.value}
                    onChange={(e) =>
                      handleComponentChange(idx, "value", e.target.value)
                    }
                    className="text-xs h-9"
                  />
                </div>
                <div className="w-16">
                  <Input
                    placeholder="Đơn vị"
                    value={comp.unit}
                    onChange={(e) =>
                      handleComponentChange(idx, "unit", e.target.value)
                    }
                    className="text-xs h-9"
                  />
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  type="button"
                  onClick={() => removeComponent(idx)}
                  className="h-9 w-9 p-0"
                >
                  x
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={addComponent}
              className="w-full text-xs"
            >
              + Thêm thành phần
            </Button>
          </div>
        )}

        {valueType === "string" && (
          <Input
            placeholder="Kết quả văn bản"
            value={data.valueString || ""}
            onChange={(e) => handleChange("valueString", e.target.value)}
          />
        )}

        {valueType === "boolean" && (
          <select
            className="w-full rounded-xl border border-slate-200 p-2 text-sm bg-white"
            value={data.valueBoolean || ""}
            onChange={(e) => handleChange("valueBoolean", e.target.value)}
          >
            <option value="">Chọn...</option>
            <option value="true">Dương tính / Có</option>
            <option value="false">Âm tính / Không</option>
          </select>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Đánh giá</label>
        <select
          className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-slate-50 outline-none"
          value={data.interpretation || ""}
          onChange={(e) => handleChange("interpretation", e.target.value)}
        >
          <option value="">Không có</option>
          <option value="N">Bình thường</option>
          <option value="H">Cao</option>
          <option value="L">Thấp</option>
          <option value="A">Bất thường</option>
        </select>
      </div>
    </div>
  );
}
