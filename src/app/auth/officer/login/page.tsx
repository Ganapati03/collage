import Image from "next/image";
import Link from "next/link";
import { LoginForm, AuthSidebar } from "@/features/auth";

export default function OfficerLoginPage() {
  return (
    <div className="min-h-screen w-full flex bg-background">
      <AuthSidebar 
        title="Welcome to"
        heading="Atria Placement Admin"
        description="Secure portal for college officers and placement coordinators"
      />

      {/* Right Column - Login Form */}
      <div className="flex-1 flex flex-col justify-center bg-background">
        {/* Mobile Logo Header */}
        <div className="lg:hidden w-full p-6 flex justify-center border-b border-border">
          <Link href="/">
            <Image
              src="/Atria-logo.f721d879.png"
              alt="Atria Logo"
              width={140}
              height={48}
              className="object-contain h-10 w-auto"
              priority
            />
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center py-12">
          <LoginForm role="officer" />
        </div>
      </div>
    </div>
  );
}
