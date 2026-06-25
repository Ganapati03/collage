import { Navbar, Footer } from "@/features/landing";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col relative bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Placeholder Hero Section to enable scrolling */}
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/30 pt-20 px-4">
          <div className="text-center space-y-6 max-w-3xl">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground">
              Welcome to the Atria Placement Portal
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Empowering students and connecting them with top-tier companies. Your journey to a successful career starts here.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
