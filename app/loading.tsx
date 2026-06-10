import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex h-full items-center justify-center bg-[#f5f5f7] p-6">
      <div className="flex items-center gap-3 rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-600 shadow-[0_12px_30px_rgba(24,24,27,0.06)]">
        <Loader2 className="h-4 w-4 animate-spin text-zinc-950" />
        正在载入机会数据
      </div>
    </div>
  );
}
