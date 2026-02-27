import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function About() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4">
        {/* Vision Section */}
        <section className="mb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8">The Vision</h1>
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  At Business Zone Global Media, we believe that every brand, person, and culture has a story waiting to be told. 
                  Our mission is to uncover these narratives and present them to the world with cinematic beauty and emotional depth.
                </p>
                <p>
                  Founded in 2020, we have grown from a small passionate team into a global media production house, 
                  working with clients across 3 continents.
                </p>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="relative aspect-square md:aspect-[4/5] bg-white/5 rounded-lg border border-white/10 overflow-hidden"
            >
              {/* Placeholder for About Image */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black via-transparent to-primary/10" />
              <div className="absolute inset-0 flex items-center justify-center text-white/20 font-serif text-9xl font-bold">
                BZ
              </div>
            </motion.div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-secondary/20 -mx-4 px-4 py-20">
          <div className="container mx-auto max-w-5xl text-center">
            <h2 className="text-3xl font-serif font-bold mb-12">Why Choose Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "Cinematic Quality", desc: "We use cinema-grade equipment and techniques to give your content a premium look." },
                { title: "Global Perspective", desc: "Our diverse team brings cultural sensitivity and global trends to every project." },
                { title: "Story First", desc: "We don't just shoot footage; we craft narratives that resonate emotionally." }
              ].map((item, i) => (
                <div key={i} className="bg-background/50 p-8 rounded-lg border border-white/5">
                  <h3 className="text-xl font-bold mb-4 text-primary">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-24 text-center">
          <h2 className="text-3xl font-serif font-bold mb-6">Ready to start your journey?</h2>
          <Link href="/booking">
            <Button size="lg" className="bg-primary text-black hover:bg-primary/90">
              Book a Consultation
            </Button>
          </Link>
        </section>
      </div>
    </div>
  );
}
