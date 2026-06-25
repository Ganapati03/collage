import { Navbar, Footer, BlogSection } from "@/features/landing";

export default function BlogsPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans antialiased">
      <Navbar />
      
      <main className="flex-1 flex flex-col pt-24">
        {/* We reuse the BlogSection component, which inherently has padding */}
        <div className="flex-1 pb-16">
          <BlogSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}
