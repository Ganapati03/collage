import { Navbar, Footer, AboutContent } from "@/features/landing";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans antialiased">
      <Navbar />
      
      <main className="flex-1 flex flex-col pt-16 md:pt-20">
        <AboutContent />
      </main>

      <Footer />
    </div>
  );
}
