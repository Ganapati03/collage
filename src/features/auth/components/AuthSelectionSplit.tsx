import { Button } from "@/components/ui/button";
import Link from "next/link";

export const AuthSelectionSplit = () => {
  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 w-full h-full max-w-7xl mx-auto">
      {/* Student Section */}
      <section className="flex flex-col items-center justify-center p-12 md:p-24 border-b md:border-b-0 md:border-r border-border hover:bg-muted/10 transition-colors duration-500">
        <div className="bg-foreground text-background text-[11px] font-bold tracking-widest px-3 py-1 rounded-full mb-6 uppercase">
          Student
        </div>
        <h2 className="text-3xl md:text-[40px] font-semibold mb-6 text-foreground tracking-tight">
          For <span className="italic font-normal">Students</span>
        </h2>
        <p className="text-muted-foreground text-center text-base max-w-[400px] mb-12 leading-relaxed">
          Access your dashboard to apply for placements, view jobs, track applications, and manage your career profile.
        </p>
        <div className="flex flex-col items-center w-full max-w-[160px] gap-8">
          <Button className="w-full h-12 text-base font-semibold rounded-md" render={<Link href="/auth/student/login" />} nativeButton={false}>
            Login
          </Button>
          
          <div className="text-center text-sm">
            <span className="text-muted-foreground block mb-1">Don't have an account?</span>
            <Link href="/auth/student/register" className="text-rose-600 font-semibold hover:text-rose-700 transition-colors">
              Sign up.
            </Link>
          </div>
        </div>
      </section>

      {/* Alumni Section */}
      <section className="flex flex-col items-center justify-center p-12 md:p-24 hover:bg-muted/10 transition-colors duration-500 mt-[44px] md:mt-0">
        <h2 className="text-3xl md:text-[40px] font-semibold mb-6 text-foreground tracking-tight">
          For <span className="italic font-normal">Alumni</span>
        </h2>
        <p className="text-muted-foreground text-center text-base max-w-[400px] mb-12 leading-relaxed">
          Join our alumni network, offer referrals, mentor students, prepare them for interviews, and participate in campus activities.
        </p>
        <div className="flex flex-col items-center w-full max-w-[160px] gap-8">
          <Button className="w-full h-12 text-base font-semibold rounded-md" render={<Link href="/auth/alumni/login" />} nativeButton={false}>
            Login
          </Button>
          
          <div className="text-center text-sm">
            <span className="text-muted-foreground block mb-1">Don't have an account?</span>
            <Link href="/auth/alumni/register" className="text-rose-600 font-semibold hover:text-rose-700 transition-colors">
              Sign up.
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
