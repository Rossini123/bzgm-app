import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Handshake } from "lucide-react";

interface Partner {
  id: string;
  name: string;
  logo?: string;
  website?: string;
  category?: string;
}

export default function Partners() {
  const { data: partners = [] } = useQuery<Partner[]>({
    queryKey: ["/api/partners"],
  });

  if (partners.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-black/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Handshake className="text-primary" size={24} />
            <span className="text-primary text-sm font-medium tracking-wider uppercase">Our Partners</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Trusted by Leading Organizations
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We're proud to collaborate with schools, hotels, venues, and companies across Zambia and beyond.
          </p>
        </motion.div>

        <div className="relative overflow-hidden">
          <div className="flex animate-scroll gap-12 py-8">
            {[...partners, ...partners].map((partner, index) => (
              <motion.div
                key={`${partner.id}-${index}`}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="flex-shrink-0"
              >
                {partner.website ? (
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block group"
                    data-testid={`partner-link-${partner.id}`}
                  >
                    <PartnerCard partner={partner} />
                  </a>
                ) : (
                  <PartnerCard partner={partner} />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}

function PartnerCard({ partner }: { partner: Partner }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-6 min-w-[200px] h-[120px] flex items-center justify-center hover:bg-white/10 transition-colors group" data-testid={`card-partner-${partner.id}`}>
      {partner.logo ? (
        <img
          src={partner.logo}
          alt={partner.name}
          className="max-h-16 max-w-[160px] object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
        />
      ) : (
        <div className="text-center">
          <span className="text-lg font-bold text-white/70 group-hover:text-primary transition-colors">
            {partner.name}
          </span>
          {partner.category && (
            <span className="block text-xs text-muted-foreground capitalize mt-1">
              {partner.category}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
