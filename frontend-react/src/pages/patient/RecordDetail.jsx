import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { patientAPI, session } from "../../services/api";
import {
  ArrowLeft,
  Calendar,
  User,
  Activity,
  Pill,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Database,
  Code,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { motion } from "framer-motion";

export default function RecordDetail() {
  const { recordId } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const user = session.get();
        if (!user) {
          navigate("/");
          return;
        }
        // Assuming user.patientId is stored in session or we use a hardcoded one for now if not available
        // In this app context, patientId seems to be commonly hardcoded or retrieved.
        // Let's try to get it from the session logic used elsewhere or params.
        // For now, let's use the one from the session if available, or 'Patient01' as fallback for demo.
        const pid = user.userId || user.patientId || "Patient01";

        const data = await patientAPI.getRecordById(user.userId, pid, recordId);
        if (data.success) {
          setRecord(data.data);
        } else {
          setError(data.message || "Failed to load record");
        }
      } catch (err) {
        console.error(err);
        setError("Error connecting to server");
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [recordId, navigate]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="p-8 text-center max-w-lg mx-auto mt-20">
        <div className="bg-red-50 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">
          Không thể tải hồ sơ
        </h2>
        <p className="text-slate-500 mb-6">{error || "Hồ sơ không tồn tại"}</p>
        <Button onClick={() => navigate(-1)} variant="secondary">
          Quay lại
        </Button>
      </div>
    );
  }

  const fhir = record.fhirData;
  const isIntegrityValid = record.integrityValid;

  const renderContent = () => {
    if (!fhir)
      return (
        <p className="text-slate-400 italic">
          Dữ liệu không khả dụng hoặc lỗi giải mã.
        </p>
      );

    switch (fhir.resourceType) {
      case "Observation":
        return <ObservationDetail resource={fhir} />;
      case "MedicationRequest":
        return <MedicationDetail resource={fhir} />;
      case "Procedure":
        return <ProcedureDetail resource={fhir} />;
      default:
        return <p>Loại hồ sơ: {fhir.resourceType}</p>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 lg:p-10 animate-in fade-in duration-500">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="hover:bg-slate-200/50 rounded-full h-10 w-10"
          >
            <ArrowLeft className="h-5 w-5 text-slate-600" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Chi tiết hồ sơ
            </h1>
            <p className="text-slate-500 text-sm flex items-center gap-2">
              ID:{" "}
              <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                {record.recordId}
              </span>
            </p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {isIntegrityValid ? (
              <Badge
                variant="success"
                className="gap-1.5 pl-1.5 pr-2.5 py-1.5 text-sm"
              >
                <ShieldCheck className="h-4 w-4" /> Đã xác thực blockchain
              </Badge>
            ) : (
              <Badge
                variant="destructive"
                className="gap-1.5 pl-1.5 pr-2.5 py-1.5 text-sm"
              >
                <AlertTriangle className="h-4 w-4" /> Phát hiện giả mạo
              </Badge>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Key Info */}
          <div className="space-y-6">
            <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-slate-200/50">
              <div className="h-24 bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden">
                <div className="absolute inset-0 bg-white/10 pattern-grid-lg opacity-20"></div>
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
              </div>
              <div className="p-6 pt-0 relative">
                <div className="h-16 w-16 bg-white rounded-2xl shadow-xl -mt-8 flex items-center justify-center mb-4">
                  {getIconForType(fhir?.resourceType)}
                </div>

                <h2 className="text-xl font-bold text-slate-900 mb-1">
                  {getRecordTitle(fhir)}
                </h2>
                <Badge variant="secondary" className="mb-6">
                  {fhir?.resourceType || "Unknown Type"}
                </Badge>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Bác sĩ
                      </p>
                      <p className="text-slate-700 font-medium">
                        {record.doctorId}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Ngày tạo
                      </p>
                      <p className="text-slate-700 font-medium">
                        {new Date(record.timestamp).toLocaleString("vi-VN")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                      <Database className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Lưu trữ
                      </p>
                      <p className="text-slate-700 font-medium text-xs break-all">
                        IPFS CID: {record.ipfsCid?.substring(0, 15)}...
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Detailed Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-600" />
                Nội dung chi tiết
              </h3>
              {renderContent()}
            </Card>

            <Card className="bg-slate-900 text-slate-300 border-slate-800 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-mono text-sm font-semibold text-white flex items-center gap-2">
                  <Code className="h-4 w-4 text-emerald-400" />
                  Raw FHIR JSON
                </h3>
                <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">
                  Read-only
                </span>
              </div>
              <div className="p-6 overflow-x-auto">
                <pre className="font-mono text-xs leading-relaxed text-emerald-300/90">
                  {JSON.stringify(fhir, null, 2)}
                </pre>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Helper Components & Functions ---

function ObservationDetail({ resource }) {
  const getValue = () => {
    if (resource.valueQuantity)
      return `${resource.valueQuantity.value} ${resource.valueQuantity.unit}`;
    if (resource.valueString) return resource.valueString;
    return "N/A";
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock label="Trạng thái" value={resource.status} />
        <InfoBlock
          label="Danh mục"
          value={resource.category?.[0]?.coding?.[0]?.code}
        />
        <InfoBlock label="Code" value={resource.code?.coding?.[0]?.code} />
        <InfoBlock
          label="Thời gian đo"
          value={new Date(resource.effectiveDateTime).toLocaleString("vi-VN")}
        />
      </div>

      {resource.component ? (
        <div className="mt-4 border rounded-xl overflow-hidden border-slate-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Thành phần</th>
                <th className="px-4 py-3">Giá trị</th>
                <th className="px-4 py-3">Đơn vị</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resource.component.map((comp, i) => (
                <tr key={i} className="hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {comp.code?.text}
                  </td>
                  <td className="px-4 py-3 text-indigo-600 font-bold">
                    {comp.valueQuantity?.value}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {comp.valueQuantity?.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 p-6 bg-indigo-50 rounded-xl text-center border border-indigo-100">
          <p className="text-sm text-indigo-500 uppercase font-semibold mb-1">
            Kết quả
          </p>
          <p className="text-4xl font-bold text-indigo-700">{getValue()}</p>
        </div>
      )}
    </div>
  );
}

function MedicationDetail({ resource }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock label="Trạng thái" value={resource.status} />
        <InfoBlock label="Mục đích" value={resource.intent} />
        <InfoBlock label="Ngày kê đơn" value={resource.authoredOn} />
        <InfoBlock
          label="Bác sĩ kê"
          value={resource.requester?.display || "N/A"}
        />
      </div>

      <div className="bg-purple-50 p-5 rounded-xl border border-purple-100 mt-4">
        <h4 className="text-purple-800 font-semibold mb-3 flex items-center gap-2">
          <Pill className="h-4 w-4" /> Hướng dẫn sử dụng
        </h4>
        <div className="space-y-2 text-sm text-purple-900/80">
          {resource.dosageInstruction?.map((dosage, i) => (
            <p key={i} className="leading-relaxed">
              <span className="font-bold">•</span> {dosage.text}
              {dosage.route && (
                <span className="text-xs bg-purple-200 px-2 py-0.5 rounded ml-2 text-purple-800">
                  {dosage.route.text}
                </span>
              )}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProcedureDetail({ resource }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock label="Trạng thái" value={resource.status} />
        <InfoBlock label="Kết quả" value={resource.outcome?.text || "N/A"} />
        <InfoBlock
          label="Thời gian"
          value={new Date(resource.performedDateTime).toLocaleString("vi-VN")}
        />
        <InfoBlock
          label="Vị trí"
          value={resource.bodySite?.[0]?.text || "N/A"}
        />
      </div>

      <div className="bg-slate-100 p-4 rounded-xl mt-4">
        <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
          Người thực hiện
        </p>
        <p className="font-medium text-slate-800">
          {resource.performer?.[0]?.actor?.display || "Unknown"}
        </p>
      </div>
    </div>
  );
}

function InfoBlock({ label, value }) {
  return (
    <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
      <p className="text-xs font-semibold text-slate-400 uppercase mb-1">
        {label}
      </p>
      <p className="font-medium text-slate-700 truncate" title={value}>
        {value}
      </p>
    </div>
  );
}

function getIconForType(type) {
  switch (type) {
    case "Observation":
      return <Activity className="h-8 w-8 text-emerald-500" />;
    case "MedicationRequest":
      return <Pill className="h-8 w-8 text-purple-500" />;
    case "Procedure":
      return <Activity className="h-8 w-8 text-blue-500" />;
    default:
      return <FileText className="h-8 w-8 text-slate-500" />;
  }
}

function getRecordTitle(fhir) {
  if (!fhir) return "Unknown Record";
  if (fhir.code && fhir.code.text) return fhir.code.text;
  if (fhir.medicationCodeableConcept && fhir.medicationCodeableConcept.text)
    return fhir.medicationCodeableConcept.text;
  return fhir.resourceType;
}
