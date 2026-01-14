import React, { useState } from "react";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { patientAPI, session } from "../services/api";

export function AccessModal({ isOpen, onClose }) {
  const [doctorId, setDoctorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const user = session.get();
      await patientAPI.grantAccess(user.userId, user.userId, doctorId);
      setMessage({ type: "success", text: `Đã cấp quyền cho ${doctorId}` });
      setTimeout(onClose, 2000);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Không thể cấp quyền",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cấp quyền cho bác sĩ">
      <form onSubmit={handleSubmit} className="space-y-4">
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
        <div className="space-y-2">
          <label className="text-sm font-medium">Mã bác sĩ</label>
          <Input
            placeholder="Ví dụ: Doctor01"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full" isLoading={loading}>
          Cấp quyền
        </Button>
      </form>
    </Modal>
  );
}
