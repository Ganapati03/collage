import { MockInterviewManager } from "@/features/dashboard/officer/components/MockInterviewManager";

export const metadata = {
  title: "AI Interviews | Placement Admin",
  description: "Manage AI Mock Interview Templates",
};

export default function OfficerMockInterviewsPage() {
  return (
    <div className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      <MockInterviewManager />
    </div>
  );
}
