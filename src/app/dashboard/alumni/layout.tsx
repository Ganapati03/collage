import { AlumniSidebar, AlumniHeader } from "@/features/dashboard";

export default function AlumniDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar - hidden on mobile by default, handled in component */}
      <AlumniSidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:ml-64 transition-all min-w-0">
        <AlumniHeader />
        
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
