import WorkPackageRow from "./WorkPackageRow";

interface WorkPackage {
  id: number;
  subject: string;
  status: string;
  assignee: string;
  priority: "low" | "normal" | "high";
}

interface Props {
  title: string;
  description: string;
  workPackages: WorkPackage[];
}

export default function WorkPackageCard({ title, description, workPackages }: Props) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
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
