import Image from "next/image";
import Link from "next/link";

interface AuthSidebarProps {
  title: string;
  heading: string;
  description: string;
}

export const AuthSidebar = ({ title, heading, description }: AuthSidebarProps) => {
  return (
    <div className="hidden lg:flex flex-1 flex-col justify-center px-12 lg:px-24 bg-zinc-950 text-white relative overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
      >
        <source src="/globe.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />

      <div className="relative z-10 max-w-xl">
        <div className="mb-12">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/Atria-logo.f721d879.png"
              alt="Atria Logo"
              width={120}
              height={40}
              className="object-contain h-8 w-auto brightness-0 invert"
              priority
            />
          </Link>
        </div>

        <h2 className="text-xl md:text-2xl font-medium text-zinc-300 mb-2">
          {title}
        </h2>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">
          {heading}
        </h1>
        <p className="text-zinc-400 text-base md:text-lg">
          {description}
        </p>
        <div className="mt-4">
          <span className="text-rose-500 font-medium text-sm">Know more</span>
        </div>
      </div>
    </div>
  );
};
