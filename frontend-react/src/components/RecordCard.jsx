import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import {
  FileText,
  Calendar,
  User,
  Activity,
  Pill,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export function RecordCard({ record, onViewDetail, onHistory }) {
  const navigate = useNavigate();
  const { timestamp, doctorId, fhirData, integrityValid } = record;
  const date = new Date(timestamp).toLocaleDateString();

  // Extract summary info from FHIR data if available
  const type = fhirData?.resourceType || "Hồ sơ không xác định";
  const summary = getSummary(fhirData);

  return (
    <Card
      className={`transition-all hover:shadow-lg ${
        !integrityValid ? "border-red-500" : ""
      }`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">
          {type}
        </CardTitle>
        <FileText className="h-4 w-4 text-slate-500" />
      </CardHeader>
      <CardContent>
        <div className="text-xl font-bold">{summary}</div>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
          <User className="h-3 w-3" /> Bs. {doctorId}
        </p>
        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
          <Calendar className="h-3 w-3" /> {date}
        </p>
        {!integrityValid && (
          <p className="text-xs text-red-500 font-bold mt-2">
            ⚠️ Phát hiện giả mạo
          </p>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          size="sm"
          variant="outline"
          className="w-full border-slate-200 hover:bg-slate-50 text-slate-600"
          onClick={() => navigate(`/patient/records/${record.recordId}`)}
        >
          Xem chi tiết
        </Button>
        {onHistory && (
          <Button variant="ghost" size="sm" onClick={() => onHistory(record)}>
            Lịch sử
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

function getSummary(fhirData) {
  if (!fhirData) return "Dữ liệu mã hóa";
  if (fhirData.resourceType === "Condition")
    return fhirData.code?.coding?.[0]?.display || "Bệnh lý";
  if (fhirData.resourceType === "MedicationRequest")
    return fhirData.medicationCodeableConcept?.text || "Thuốc";
  if (fhirData.resourceType === "Observation") {
    const val = fhirData.valueQuantity
      ? `${fhirData.valueQuantity.value} ${fhirData.valueQuantity.unit}`
      : "";
    return (fhirData.code?.text || "Chỉ số") + " " + val;
  }
  return "Hồ sơ y tế";
}
