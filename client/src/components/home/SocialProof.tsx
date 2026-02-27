export default function SocialProof() {
  const clients = ["TechVibe", "LuxeHotels", "CulturalArts", "CityCouncil", "TravelCo", "FashionWeek"];
  
  return (
    <section className="py-12 border-y border-white/5 bg-black/20">
      <div className="container mx-auto px-4">
        <p className="text-center text-muted-foreground text-sm uppercase tracking-widest mb-8">Trusted by 50+ businesses & organizations</p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
          {clients.map((client) => (
            <div key={client} className="text-xl font-serif font-bold text-white/40">
              {client}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
