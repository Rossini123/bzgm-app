import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import project1 from "@assets/generated_images/fashion_brand_commercial_shoot_behind_the_scenes.png";
import project2 from "@assets/generated_images/cinematic_wedding_couple_sunset_shot.png";
import project3 from "@assets/generated_images/travel_photography_of_a_mountain_landscape.png";
import project4 from "@assets/generated_images/cultural_heritage_documentary_scene.png";

const projects = [
  {
    id: 1,
    title: "Vogue Noir",
    category: "Commercial",
    image: project1,
    size: "large" // Span 2 cols
  },
  {
    id: 2,
    title: "Alpine Echoes",
    category: "Travel",
    image: project3,
    size: "small"
  },
  {
    id: 3,
    title: "Golden Vows",
    category: "Wedding",
    image: project2,
    size: "small"
  },
  {
    id: 4,
    title: "Roots of Tradition",
    category: "Cultural",
    image: project4,
    size: "large"
  }
];

export default function FeaturedProjects() {
  return (
    <section className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-2">Featured Projects</h2>
            <p className="text-muted-foreground">Recent highlights from our lens.</p>
          </div>
          <Link href="/portfolio">
            <Button variant="outline" className="hidden md:flex border-white/20">View Full Portfolio</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`group relative overflow-hidden rounded-lg aspect-[4/3] ${
                project.size === "large" ? "md:col-span-1" : "md:col-span-1" 
              }`}
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors z-10" />
              <img 
                src={project.image} 
                alt={project.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-0 left-0 p-8 z-20 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <span className="text-primary text-xs font-bold tracking-widest uppercase mb-2 block opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                  {project.category}
                </span>
                <h3 className="text-white font-serif text-2xl font-bold">{project.title}</h3>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Link href="/portfolio">
            <Button variant="outline" className="w-full border-white/20">View Full Portfolio</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
