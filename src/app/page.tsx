import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Code, Bot, BarChart, FileText, Target } from "lucide-react";

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="bg-card/50 p-6 rounded-lg shadow-md flex flex-col items-center text-center">
    <div className="bg-primary/10 p-3 rounded-full mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-2 font-headline">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);


export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Code className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground font-headline">
            Codeforces Guru
          </h1>
        </div>
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
      </header>

      <main className="flex-grow">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 text-center py-20 md:py-32">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 font-headline bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Analyze. Improve. Conquer.
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            The ultimate AI-powered analyst and mentor to elevate your competitive programming journey on Codeforces.
          </p>
          <Button size="lg" asChild className="shadow-lg">
            <Link href="/login">Get Started for Free</Link>
          </Button>
        </section>

        <section className="bg-background/50 py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <h3 className="text-3xl font-bold text-center mb-12 font-headline">Features Powered by AI</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <FeatureCard 
                        icon={<Bot className="h-8 w-8 text-primary"/>}
                        title="AI Coding Coach"
                        description="Get personalized advice and answers to your coding questions from an AI mentor that understands your profile."
                    />
                    <FeatureCard 
                        icon={<Target className="h-8 w-8 text-primary"/>}
                        title="Contest Readiness"
                        description="Predict your readiness for upcoming contests with an AI-generated score based on your performance trends."
                    />
                    <FeatureCard 
                        icon={<BarChart className="h-8 w-8 text-primary"/>}
                        title="Smart Learning Paths"
                        description="Receive customized, multi-day learning plans to systematically tackle your weaknesses."
                    />
                </div>
            </div>
        </section>
      </main>

      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Codeforces Guru. All rights reserved.</p>
      </footer>
    </div>
  );
}
