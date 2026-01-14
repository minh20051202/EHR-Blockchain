import React, { useState } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { authAPI } from "../../services/api";

export function RegisterForm({ onSuccess, switchToLogin }) {
  const [formData, setFormData] = useState({
    adminId: "",
    userId: "",
    password: "",
    name: "",
    dob: "",
    city: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { adminId, userId, password, name, dob, city } = formData;
      const response = await authAPI.register(
        adminId,
        userId,
        password,
        name,
        dob,
        city
      );

      if (
        response.message &&
        response.message.includes("already been enrolled")
      ) {
        throw new Error("Tài khoản bệnh nhân đã tồn tại.");
      }

      setSuccess("Đăng ký thành công! Bạn có thể đăng nhập ngay.");
      setTimeout(() => {
        onSuccess?.(); // Close modal or switch
        switchToLogin?.(userId); // Switch to login with prefilled (if implemented)
      }, 2000);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 text-sm text-emerald-500 bg-emerald-50 rounded-md">
          {success}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Mã admin</label>
          <Input
            id="adminId"
            placeholder="Hospital01"
            required
            value={formData.adminId}
            onChange={handleChange}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Mã người dùng</label>
          <Input
            id="userId"
            placeholder="User ID"
            required
            value={formData.userId}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Mật khẩu</label>
        <Input
          id="password"
          type="password"
          required
          value={formData.password}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Họ tên</label>
        <Input
          id="name"
          placeholder="Họ và tên"
          required
          value={formData.name}
          onChange={handleChange}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Ngày sinh</label>
          <Input
            id="dob"
            type="date"
            required
            value={formData.dob}
            onChange={handleChange}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Thành phố</label>
          <Input
            id="city"
            placeholder="Hà Nội"
            required
            value={formData.city}
            onChange={handleChange}
          />
        </div>
      </div>

      <Button
        type="submit"
        variant="success"
        className="w-full"
        isLoading={loading}
      >
        Đăng ký
      </Button>
    </form>
  );
}
