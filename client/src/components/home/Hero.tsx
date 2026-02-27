import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/cinematic_film_camera_close_up_with_moody_lighting.png";
import { useSiteContent } from "@/hooks/useSiteContent";

export default function Hero() {
  const { getContent } = useSiteContent();
  
  const tagline = getContent("hero_tagline", "Global Media Production");
  const title = getContent("hero_title", "Stories Worth Telling.");
  const subtitle = getContent("hero_subtitle", "Moments Worth Keeping.");
  const description = getContent("hero_description", "Award-winning photography & videography that captures the soul of your story—from corporate brands to cultural movements.");
  
  return (
    <div className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10" />
        <div className="absolute inset-0 bg-black/40 z-10" />
        <img 
          src={heroImage} 
          alt="Cinematic Camera" 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="relative z-20 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h2 className="text-primary font-medium tracking-[0.2em] text-sm md:text-base uppercase mb-6" data-testid="text-hero-tagline">
            {tagline}
          </h2>
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-8">
            {title}<br />
            <span className="italic font-light text-white/90" data-testid="text-hero-subtitle">{subtitle}</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg md:text-xl mb-10 leading-relaxed font-light" data-testid="text-hero-description">
            {description}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/portfolio">
              <Button size="lg" variant="outline" className="min-w-[160px] border-white/20 hover:bg-white/10 text-white" data-testid="button-view-work">
                View Our Work
              </Button>
            </Link>
            <Link href="/booking">
              <Button size="lg" className="min-w-[160px] bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-start-project">
                Start Project
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
      
      {/* Scroll Indicator */}
      <motion.div 
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      >
        <div className="w-[1px] h-16 bg-gradient-to-b from-transparent via-white/50 to-transparent"></div>
      </motion.div>
    </div>
  );
}
