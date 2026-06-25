"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useScrollBlur } from "../hooks/useScrollBlur";
import { MobileNav } from "./MobileNav";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Alumni", href: "/alumni" },
  { label: "Placement", href: "/#placement" },
  { label: "Blogs", href: "/blogs" },
  { label: "Community", href: "/#community" },
  { label: "About", href: "/about" },
];

export const Navbar = () => {
  const isScrolled = useScrollBlur(20);

  return (
    <motion.header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/70 backdrop-blur-md border-b border-border shadow-sm py-3"
          : "bg-transparent py-5"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 shrink-0">
          <Image
            src="/Atria-logo.f721d879.png"
            alt="Atria Logo"
            width={140}
            height={48}
            className="object-contain h-10 w-auto"
            priority
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-foreground/70 hover:text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-4">
          <div className="hidden md:block">
            <Button variant="default" className="font-semibold px-6" render={<Link href="/auth" />} nativeButton={false}>
              Get Started
            </Button>
          </div>
          <MobileNav links={NAV_LINKS} />
        </div>
      </div>
    </motion.header>
  );
};
