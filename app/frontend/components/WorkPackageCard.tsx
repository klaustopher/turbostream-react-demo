import WorkPackageRow from "./WorkPackageRow";

interface WorkPackage {
  id: number;
  subject: string;
  status: string;
  assignee: string;
  priority: "low" | "normal" | "high";
}

interface Props {
  workPackages: WorkPackage[];
}

export default function WorkPackageCard({ workPackages }: Props) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Work Packages</h1>
        <p className="text-sm text-slate-500 mt-1">
          Click a status badge to advance it. Props update via Turbo Stream.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm ring-1 ring-slate-900/5 overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {workPackages.map((wp) => (
            <WorkPackageRow key={wp.id} workPackage={wp} />
          ))}
        </ul>
      </div>
    </div>
  );
}
