import Image from "next/image";
import { Users, BookOpen, GraduationCap, Trophy, Microscope, Award } from "lucide-react";

const STATS = [
  { label: "Students", value: "4,500+", icon: Users },
  { label: "Faculty & Staff", value: "250+", icon: BookOpen },
  { label: "UG Programs", value: "9", icon: GraduationCap },
  { label: "PG Programs", value: "3", icon: Trophy },
  { label: "Research Centers", value: "9", icon: Microscope },
];

export const AboutContent = () => {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative w-full py-24 md:py-32 overflow-hidden bg-zinc-950 text-white">
        {/* Placeholder for future background image of the campus */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/50 to-zinc-950" />
        
        <div className="container relative z-10 mx-auto px-6 max-w-7xl">
          <div className="max-w-3xl">
            <h2 className="text-rose-500 font-semibold tracking-wider uppercase text-sm mb-4">About Us</h2>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Empowering Innovation,<br />Enabling Transformation
            </h1>
            <p className="text-lg md:text-xl text-zinc-300 leading-relaxed">
              Established in 2000 under the ASKB Charitable Trust, Atria Institute of Technology is an Autonomous Institution affiliated with Visvesvaraya Technological University (VTU), Belagavi.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-background border-b border-border">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {STATS.map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center justify-center p-6 text-center space-y-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50">
                <div className="p-3 bg-rose-100 dark:bg-rose-950/50 rounded-full text-rose-600 dark:text-rose-400">
                  <stat.icon className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-bold text-foreground">{stat.value}</h3>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accreditations Strip */}
      <section className="py-8 bg-rose-600 text-white">
        <div className="container mx-auto px-6 max-w-7xl flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-12 lg:space-x-24 text-center">
          <div className="flex items-center space-x-3">
            <Award className="w-8 h-8 opacity-80" />
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-100">NAAC Grade</p>
              <p className="text-xl font-bold">'A++' Accredited</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Award className="w-8 h-8 opacity-80" />
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-100">Approval</p>
              <p className="text-xl font-bold">AICTE & Govt of Karnataka</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Award className="w-8 h-8 opacity-80" />
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-100">Accreditation</p>
              <p className="text-xl font-bold">NBA Accredited Programs</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Content Blocks */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6 max-w-7xl">
          
          {/* Block 1 */}
          <div className="flex flex-col lg:flex-row items-center gap-16 mb-24">
            <div className="lg:w-1/2 space-y-6">
              <h3 className="text-3xl font-bold text-foreground">Driving Innovation Through Learning</h3>
              <p className="text-lg text-muted-foreground leading-relaxed">
                At Atria IT, learning goes beyond the classroom. The institute fosters <strong>Experiential Learning</strong>, collaboration with research organisations, Centers of Excellence, leading educational institutions in India and abroad, and industry partners.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                This vibrant ecosystem encourages our students to solve real-world challenges through innovation, critical thinking, and teamwork. Our 17.5-acre lush green campus in the heart of Bengaluru provides the perfect backdrop for this immersive experience.
              </p>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1200&auto=format&fit=crop" 
                  alt="Students collaborating" 
                  className="object-cover w-full h-full"
                />
              </div>
            </div>
          </div>

          {/* Block 2 */}
          <div className="flex flex-col lg:flex-row-reverse items-center gap-16">
            <div className="lg:w-1/2 space-y-6">
              <h3 className="text-3xl font-bold text-foreground">Embracing New Education Paradigms</h3>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Aligned with the <strong>National Education Policy (NEP)</strong>, Atria Institute of Technology has adopted flexible academic structures and introduced courses heavily focused on future skills and emerging technologies.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                These forward-thinking initiatives equip our diverse student body with a balanced blend of contemporary competencies and strong foundational knowledge, preparing them not just for their first job, but for lifelong career success.
              </p>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop" 
                  alt="Modern learning environments" 
                  className="object-cover w-full h-full"
                />
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
