import { Navbar, Footer } from "@/features/landing";
import { 
  AlumniHero, 
  AlumniFeatures, 
  AlumniShowcase, 
  AlumniCTA 
} from "@/features/alumni";

export default function AlumniPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans antialiased">
      <Navbar />
      
      <main className="flex-1 flex flex-col">
        <AlumniHero />
        <AlumniFeatures />
        <AlumniShowcase />
        <AlumniCTA />
      </main>

      <Footer />
    </div>
  );
}
