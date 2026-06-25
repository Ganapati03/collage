import Image from "next/image";
import Link from "next/link";
import { AuthSelectionSplit } from "@/features/auth";

export default function AuthPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Minimal Header */}
      <header className="w-full py-6 px-6 md:px-12 flex items-center border-b border-border bg-background z-10 relative">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/Atria-logo.f721d879.png"
            alt="Atria Logo"
            width={140}
            height={48}
            className="object-contain h-10 w-auto"
            priority
          />
        </Link>
      </header>

      {/* Main Content - Full Height Split */}
      <main className="flex-1 flex flex-col">
        <AuthSelectionSplit />
      </main>
    </div>
  );
}
