import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";

export default function ServiceDetail() {
  const services = [
    {
      title: "Videography Services",
      description: "From concept to final cut, we create cinematic video content that engages your audience.",
      offerings: [
        "Brand Story Films",
        "Event Coverage",
        "Wedding Cinematography",
        "Documentary Projects",
        "Music Videos"
      ]
    },
    {
      title: "Photography Services",
      description: "Capturing moments with precision and artistry across various styles and needs.",
      offerings: [
        "Corporate & Branding",
        "Cultural & Heritage",
        "Event Photography",
        "Travel & Adventure",
        "Portraiture"
      ]
    }
  ];

  return (
    <div className="space-y-24">
      {services.map((service, index) => (
        <div key={index} className={`flex flex-col ${index % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-12 items-center`}>
          <div className="w-full md:w-1/2 space-y-6">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary">{service.title}</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {service.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              {service.offerings.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <div className="pt-6">
              <Link href="/booking">
                <Button className="bg-white text-black hover:bg-gray-200">
                  Book {service.title.split(' ')[0]}
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="w-full md:w-1/2">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/10 group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />
              {/* Placeholder for service image - using CSS pattern for now */}
              <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-700 via-gray-900 to-black opacity-80" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl font-serif font-bold text-white/10 group-hover:text-white/20 transition-colors">
                  {service.title.charAt(0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
