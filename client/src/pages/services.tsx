import ServiceDetail from "@/components/services/ServiceDetail";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Services() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">Our Services</h1>
          <p className="text-lg text-muted-foreground mb-8">
            We offer a comprehensive suite of visual storytelling services. 
            Whether you need a full-scale production or a single photographer, 
            we bring the same level of passion and professionalism to every project.
          </p>
          <div className="h-1 w-24 bg-primary mx-auto"></div>
        </div>
        
        <ServiceDetail />

        <div className="mt-24 bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Need something custom?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            We understand that every project is unique. Contact us directly to discuss 
            bespoke packages tailored to your specific requirements and budget.
          </p>
          <Link href="/contact">
            <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-black">
              Contact Us Directly
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
