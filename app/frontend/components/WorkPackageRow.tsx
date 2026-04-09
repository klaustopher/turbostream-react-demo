import { turboStreamFetch } from "../lib/react-turbo";

interface WorkPackage {
  id: number;
  subject: string;
  status: string;
  assignee: string;
  priority: "low" | "normal" | "high";
}

const priorityConfig: Record<WorkPackage["priority"], { label: string; classes: string }> = {
  high: { label: "High", classes: "bg-red-50 text-red-700 ring-red-600/20" },
  normal: { label: "Normal", classes: "bg-blue-50 text-blue-700 ring-blue-600/20" },
  low: { label: "Low", classes: "bg-slate-50 text-slate-600 ring-slate-500/20" },
};

const statusConfig: Record<string, { classes: string; nextHint: string }> = {
  "Open": {
    classes: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    nextHint: "Click to start",
  },
  "In Progress": {
    classes: "bg-blue-100 text-blue-700 hover:bg-blue-200",
    nextHint: "Click to close",
  },
  "Closed": {
    classes: "bg-green-100 text-green-700 hover:bg-green-200",
    nextHint: "Click to reopen",
  },
};

export default function WorkPackageRow({ workPackage }: { workPackage: WorkPackage }) {
  const status = statusConfig[workPackage.status] || statusConfig["Open"];
  const priority = priorityConfig[workPackage.priority];

  return (
    <li className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">#{workPackage.id}</span>
          <span className="font-medium truncate">{workPackage.subject}</span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">{workPackage.assignee}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${priority.classes}`}
        >
          {priority.label}
        </span>

        <button
          onClick={() => turboStreamFetch(`/work_packages/${workPackage.id}/toggle_status`)}
          title={status.nextHint}
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer transition-colors ${status.classes}`}
        >
          {workPackage.status}
        </button>
      </div>
    </li>
  );
}
