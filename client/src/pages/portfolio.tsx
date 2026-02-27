import PortfolioGrid from "@/components/portfolio/PortfolioGrid";

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">Our Portfolio</h1>
          <p className="text-lg text-muted-foreground">
            A curated collection of our finest work across the globe.
            From intimate weddings to large-scale commercial productions.
          </p>
        </div>
        
        <PortfolioGrid />
      </div>
    </div>
  );
}
