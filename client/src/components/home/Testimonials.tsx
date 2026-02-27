import { Card, CardContent } from "@/components/ui/card";
import { Quote, Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useQuery } from "@tanstack/react-query";

interface Testimonial {
  id: string;
  clientName: string;
  clientTitle?: string;
  clientImage?: string;
  content: string;
  rating: number;
  projectType?: string;
}

const fallbackTestimonials: Testimonial[] = [
  {
    id: "1",
    clientName: "Rossini Mukupa Mulenga",
    clientTitle: "Marketing Director, TechVibe",
    content: "Business Zone Global Media transformed our brand story. The video they produced wasn't just marketing material; it was art.",
    rating: 5,
  },
  {
    id: "2",
    clientName: "David Chen",
    clientTitle: "Organizer, Heritage Week",
    content: "They captured the essence of our cultural festival in a way that preserved our heritage for future generations.",
    rating: 5,
  },
  {
    id: "3",
    clientName: "Elena Rodriguez",
    clientTitle: "Bride",
    content: "Professional, punctual, and incredibly creative. They saw angles and moments that we completely missed.",
    rating: 5,
  }
];

export default function Testimonials() {
  const { data: testimonials = [] } = useQuery<Testimonial[]>({
    queryKey: ["testimonials"],
    queryFn: async () => {
      const response = await fetch("/api/testimonials");
      if (!response.ok) throw new Error("Failed to fetch testimonials");
      return response.json();
    },
  });

  const displayTestimonials = testimonials.length > 0 ? testimonials : fallbackTestimonials;

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex gap-1 justify-center mb-4">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= rating ? "text-[#d4af37] fill-[#d4af37]" : "text-gray-400"}`}
        />
      ))}
    </div>
  );

  return (
    <section className="py-24 bg-background" data-testid="section-testimonials">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-3xl font-serif font-bold text-center mb-16">Client Stories</h2>
        
        <Carousel className="w-full">
          <CarouselContent>
            {displayTestimonials.map((t) => (
              <CarouselItem key={t.id} data-testid={`testimonial-item-${t.id}`}>
                <Card className="bg-transparent border-none shadow-none">
                  <CardContent className="text-center p-6">
                    {t.clientImage ? (
                      <img
                        src={t.clientImage}
                        alt={t.clientName}
                        className="w-16 h-16 rounded-full mx-auto mb-4 object-cover"
                      />
                    ) : (
                      <Quote className="w-12 h-12 text-primary/20 mx-auto mb-6 rotate-180" />
                    )}
                    <StarRating rating={t.rating} />
                    <p className="text-xl md:text-2xl font-serif leading-relaxed mb-8 text-foreground/90 italic">
                      "{t.content}"
                    </p>
                    <div>
                      <h4 className="font-bold text-primary">{t.clientName}</h4>
                      {t.clientTitle && (
                        <p className="text-sm text-muted-foreground">{t.clientTitle}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="left-[-4rem] border-white/10 hover:bg-white/5" data-testid="button-prev-testimonial" />
            <CarouselNext className="right-[-4rem] border-white/10 hover:bg-white/5" data-testid="button-next-testimonial" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
