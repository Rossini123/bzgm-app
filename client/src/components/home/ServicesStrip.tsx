import { motion } from "framer-motion";
import { Camera, Film, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const services = [
  {
    icon: <Camera className="w-10 h-10 text-primary" />,
    title: "Cultural & Heritage",
    description: "Documenting traditions and celebrating diversity through authentic storytelling.",
    link: "/services"
  },
  {
    icon: <Film className="w-10 h-10 text-primary" />,
    title: "Commercial & Brand",
    description: "Cinematic campaigns that convert viewers into customers with high-end production.",
    link: "/services"
  },
  {
    icon: <Globe className="w-10 h-10 text-primary" />,
    title: "Adventure & Travel",
    description: "Capturing epic landscapes and authentic experiences across the globe.",
    link: "/services"
  }
];

export default function ServicesStrip() {
  return (
    <section className="py-24 bg-background relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">What We Do Best</h2>
          <div className="w-20 h-1 bg-primary mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              <Card className="bg-white/5 border-white/10 hover:border-primary/50 transition-colors duration-300 h-full">
                <CardContent className="p-8 text-center flex flex-col h-full items-center">
                  <div className="mb-6 p-4 rounded-full bg-white/5 inline-block">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-serif font-bold mb-4">{service.title}</h3>
                  <p className="text-muted-foreground mb-8 flex-grow leading-relaxed">
                    {service.description}
                  </p>
                  <Link href={service.link}>
                    <Button variant="link" className="text-primary hover:text-primary/80 p-0 h-auto font-medium uppercase tracking-wide text-xs">
                      Learn More
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
