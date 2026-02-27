import Hero from "@/components/home/Hero";
import SocialProof from "@/components/home/SocialProof";
import ServicesStrip from "@/components/home/ServicesStrip";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import Testimonials from "@/components/home/Testimonials";
import Partners from "@/components/home/Partners";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <SocialProof />
      <ServicesStrip />
      <FeaturedProjects />
      <Partners />
      <Testimonials />
    </div>
  );
}
