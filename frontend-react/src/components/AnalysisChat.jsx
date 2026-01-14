import React, { useState } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { doctorAPI } from "../services/api";
import { Send, Bot, User } from "lucide-react";

export function AnalysisChat() {
  const [patientId, setPatientId] = useState("");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim() || !patientId) return;

    const userMessage = { role: "user", content: query };
    setMessages((prev) => [...prev, userMessage]);
    setQuery("");
    setLoading(true);

    try {
      const response = await doctorAPI.analyze(patientId, userMessage.content);
      const aiMessage = {
        role: "ai",
        content: response.ai_analysis || "Không có phản hồi phân tích.",
        meta: `Đã phân tích ${response.verified_records_count} hồ sơ`,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: `Lỗi: ${err.message}`, isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2 mb-2">
          <Bot className="h-5 w-5 text-indigo-600" />
          <span className="font-semibold text-slate-700">Trợ lý y tế AI</span>
        </div>
        <Input
          placeholder="Nhập mã bệnh nhân (Ví dụ: Patient01)"
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          className="bg-white"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-slate-400 mt-20">
            <Bot className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Nhập mã bệnh nhân và đặt câu hỏi để phân tích hồ sơ.</p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : msg.isError
                  ? "bg-red-50 text-red-600 border border-red-200"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.meta && (
                <p className="text-xs mt-2 opacity-70 border-t border-slate-200/50 pt-1">
                  {msg.meta}
                </p>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-lg p-3 flex items-center gap-2">
              <div
                className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <div
                className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <div
                className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="p-4 border-t border-slate-200 bg-slate-50 flex gap-2"
      >
        <Input
          placeholder="Hỏi về thuốc, lịch sử bệnh..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading}
        />
        <Button
          type="submit"
          size="icon"
          disabled={loading || !query.trim() || !patientId}
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
