import React from "react";
import { AnalysisChat } from "../components/AnalysisChat";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../components/ui/Card";
import { BrainCircuit } from "lucide-react";

export default function Analytics() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-140px)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Phân tích AI</h1>
        <p className="text-slate-500 mt-1">
          Phân tích sâu hồ sơ bệnh nhân với sự hỗ trợ của LLM cục bộ.
        </p>
      </div>

      <Card className="flex-1 border-0 shadow-xl shadow-slate-200/50 bg-white ring-1 ring-slate-100 flex flex-col min-h-0">
        <CardHeader className="border-b border-slate-50 pb-4 flex-shrink-0">
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
              <BrainCircuit className="h-5 w-5" />
            </div>
            Trợ lý thông minh lâm sàng
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0 min-h-0 flex flex-col">
          <div className="h-full flex flex-col">
            <AnalysisChat />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
