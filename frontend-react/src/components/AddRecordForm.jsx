import React, { useState } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { doctorAPI, session } from "../services/api";
import { Loader2, Wand2 } from "lucide-react";
import { ObservationForm } from "./forms/ObservationForm";
import { MedicationForm } from "./forms/MedicationForm";
import { ProcedureForm } from "./forms/ProcedureForm";

export function AddRecordForm({ onSuccess }) {
  const [patientId, setPatientId] = useState("");
  const [resourceType, setResourceType] = useState("Observation");
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const fillSampleData = () => {
    if (!patientId) setPatientId("Patient01");
    if (resourceType === "Observation") {
      setFormData({
        status: "final",
        category: "vital-signs",
        codeText: "Blood Pressure",
        codeCode: "85354-9",
        components: [
          { name: "Systolic", value: "120", unit: "mmHg" },
          { name: "Diastolic", value: "80", unit: "mmHg" },
        ],
        effectiveDateTime: new Date().toISOString().slice(0, 16),
        interpretation: "N",
      });
    } else if (resourceType === "MedicationRequest") {
      setFormData({
        status: "active",
        intent: "order",
        medicationName: "Metformin 500mg",
        medicationCode: "J8210",
        dosageText: "Take 1 tablet twice daily with meals",
        frequency: "2",
        doseQuantity: "500mg",
        route: "oral",
        priority: "routine",
      });
    } else if (resourceType === "Procedure") {
      setFormData({
        status: "completed",
        procedureName: "Appendectomy",
        procedureCode: "47562",
        bodySite: "Abdomen",
        performer: "Dr. Smith",
        outcome: "successful",
        performedDateTime: new Date().toISOString().slice(0, 16),
      });
    }
  };

  const buildFhirResource = () => {
    const base = {
      resourceType,
      id: `${patientId}-${resourceType}-${Date.now()}`,
      subject: { reference: `Patient/${patientId}` },
    };

    if (resourceType === "Observation") {
      base.status = formData.status;
      base.category = [
        {
          coding: [
            {
              code: formData.category,
              system:
                "http://terminology.hl7.org/CodeSystem/observation-category",
            },
          ],
        },
      ];
      base.code = { text: formData.codeText };
      if (formData.codeCode)
        base.code.coding = [
          { code: formData.codeCode, system: "http://loinc.org" },
        ];
      if (formData.effectiveDateTime)
        base.effectiveDateTime = new Date(
          formData.effectiveDateTime
        ).toISOString();

      if (formData.valueQuantity) {
        base.valueQuantity = {
          value: parseFloat(formData.valueQuantity),
          unit: formData.valueUnit,
        };
      } else if (formData.valueString) {
        base.valueString = formData.valueString;
      } else if (formData.valueBoolean) {
        base.valueBoolean = formData.valueBoolean === "true";
      } else if (formData.components?.length > 0) {
        base.component = formData.components.map((c) => ({
          code: { text: c.name },
          valueQuantity: { value: parseFloat(c.value), unit: c.unit },
        }));
      }

      if (formData.interpretation) {
        base.interpretation = [
          {
            coding: [
              {
                code: formData.interpretation,
                system:
                  "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation",
              },
            ],
          },
        ];
      }
    } else if (resourceType === "MedicationRequest") {
      base.status = formData.status;
      base.intent = formData.intent;
      base.priority = formData.priority;
      base.medicationCodeableConcept = { text: formData.medicationName };
      if (formData.medicationCode)
        base.medicationCodeableConcept.coding = [
          {
            code: formData.medicationCode,
            system: "http://www.nlm.nih.gov/research/umls/rxnorm",
          },
        ];
      base.authoredOn = formData.authoredOn;
      base.dosageInstruction = [
        {
          text: formData.dosageText,
          timing: { repeat: { frequency: parseInt(formData.frequency || 1) } },
          route: { text: formData.route },
          doseAndRate: [{ doseQuantity: { value: formData.doseQuantity } }],
        },
      ]; // simplified
      if (formData.reason) base.reasonCode = [{ text: formData.reason }];
    } else if (resourceType === "Procedure") {
      base.status = formData.status;
      base.code = { text: formData.procedureName };
      if (formData.procedureCode)
        base.code.coding = [
          { code: formData.procedureCode, system: "http://snomed.info/sct" },
        ];
      base.performedDateTime = formData.performedDateTime
        ? new Date(formData.performedDateTime).toISOString()
        : undefined;
      if (formData.performer)
        base.performer = [{ actor: { display: formData.performer } }];
      if (formData.bodySite) base.bodySite = [{ text: formData.bodySite }];
      if (formData.outcome) base.outcome = { text: formData.outcome };
    }

    return base;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const user = session.get();
      const fhirData = buildFhirResource();
      console.log("Submitting FHIR:", fhirData);

      await doctorAPI.addRecord(patientId, fhirData, user.userId);

      setMessage({
        type: "success",
        text: "Đã thêm hồ sơ vào blockchain thành công!",
      });
      setTimeout(() => onSuccess?.(), 2000);
      setFormData({});
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.message || "Thêm hồ sơ thất bại",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message.text && (
        <div
          className={`p-3 text-sm rounded-md ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex gap-4 items-end">
        <div className="flex-1 space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Mã bệnh nhân
          </label>
          <Input
            placeholder="Ví dụ: Patient01"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            required
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={fillSampleData}
          title="Tự động điền dữ liệu mẫu"
        >
          <Wand2 className="h-4 w-4 text-purple-600" />
        </Button>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Loại hồ sơ</label>
        <div className="flex p-1 bg-slate-100 rounded-xl gap-1">
          {["Observation", "MedicationRequest", "Procedure"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setResourceType(type);
                setFormData({});
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                resourceType === type
                  ? "bg-white text-cyan-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {type === "Observation"
                ? "Chỉ số"
                : type === "MedicationRequest"
                ? "Thuốc"
                : "Thủ thuật"}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
        {resourceType === "Observation" && (
          <ObservationForm data={formData} onChange={setFormData} />
        )}
        {resourceType === "MedicationRequest" && (
          <MedicationForm data={formData} onChange={setFormData} />
        )}
        {resourceType === "Procedure" && (
          <ProcedureForm data={formData} onChange={setFormData} />
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white shadow-lg shadow-blue-500/20"
        isLoading={loading}
      >
        Ký & Gửi lên blockchain
      </Button>
    </form>
  );
}
