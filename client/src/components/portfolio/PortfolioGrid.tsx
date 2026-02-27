import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import project1 from "@assets/generated_images/fashion_brand_commercial_shoot_behind_the_scenes.png";
import project2 from "@assets/generated_images/cinematic_wedding_couple_sunset_shot.png";
import project3 from "@assets/generated_images/travel_photography_of_a_mountain_landscape.png";
import project4 from "@assets/generated_images/cultural_heritage_documentary_scene.png";

const categories = ["All", "Commercial", "Wedding", "Travel", "Cultural", "Events"];

const portfolioItems = [
  { id: 1, title: "Vogue Noir", category: "Commercial", image: project1 },
  { id: 2, title: "Golden Vows", category: "Wedding", image: project2 },
  { id: 3, title: "Alpine Echoes", category: "Travel", image: project3 },
  { id: 4, title: "Roots of Tradition", category: "Cultural", image: project4 },
  { id: 5, title: "City Lights", category: "Commercial", image: project1 }, // Reusing for demo
  { id: 6, title: "Desert Winds", category: "Travel", image: project3 }, // Reusing for demo
];

export default function PortfolioGrid() {
  const [filter, setFilter] = useState("All");

  const filteredItems = filter === "All" 
    ? portfolioItems 
    : portfolioItems.filter(item => item.category === filter);

  return (
    <div className="space-y-12">
      {/* Filters */}
      <div className="flex flex-wrap justify-center gap-4">
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={filter === cat ? "default" : "outline"}
            onClick={() => setFilter(cat)}
            className={`rounded-full px-6 transition-all ${
              filter === cat 
                ? "bg-primary text-black border-primary" 
                : "bg-transparent border-white/20 text-muted-foreground hover:text-white"
            }`}
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Grid */}
      <motion.div 
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence>
          {filteredItems.map((item) => (
            <motion.div
              layout
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg mb-4">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors z-10" />
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-widest">{item.category}</span>
                <h3 className="text-xl font-serif font-bold text-white mt-1 group-hover:text-primary transition-colors">{item.title}</h3>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
