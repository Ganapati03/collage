import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

interface MobileNavProps {
  links: { label: string; href: string }[];
}

export const MobileNav = ({ links }: MobileNavProps) => {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open Menu">
            <Menu className="h-6 w-6" />
          </Button>
        }
      />
      <SheetContent side="right" className="w-[300px] sm:w-[400px]">
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
        <div className="flex flex-col space-y-6 mt-8">
          <div className="flex items-center space-x-2">
            <Image
              src="/Atria-logo.f721d879.png"
              alt="Atria Logo"
              width={120}
              height={40}
              className="object-contain"
            />
          </div>
          <nav className="flex flex-col space-y-4">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-lg font-medium text-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-border flex flex-col space-y-3">
               <Button className="w-full" render={<Link href="/auth" />} nativeButton={false}>
                 Get Started
               </Button>
            </div>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
};
