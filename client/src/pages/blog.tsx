import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";

const posts = [
  {
    id: 1,
    title: "5 Tips for Cinematic Wedding Videography",
    excerpt: "Learn how to capture the emotion and beauty of a wedding day with these professional techniques.",
    date: "Dec 10, 2025",
    category: "Tips & Tricks",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80"
  },
  {
    id: 2,
    title: "Behind the Scenes: Vogue Noir Campaign",
    excerpt: "A look at the lighting setup and gear we used for our latest high-fashion commercial shoot.",
    date: "Nov 28, 2025",
    category: "Behind the Scenes",
    image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&q=80"
  },
  {
    id: 3,
    title: "The Importance of Visual Storytelling for Brands",
    excerpt: "Why your brand needs more than just pretty pictures to connect with your audience in 2025.",
    date: "Nov 15, 2025",
    category: "Industry Insights",
    image: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&q=80"
  },
  {
    id: 4,
    title: "Documenting Cultural Heritage",
    excerpt: "Our approach to preserving traditions through the lens of a camera.",
    date: "Oct 30, 2025",
    category: "Culture",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80"
  }
];

export default function Blog() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">The Lens</h1>
          <p className="text-lg text-muted-foreground">
            Insights, tips, and stories from the world of visual media.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Card key={post.id} className="bg-card border-white/10 overflow-hidden hover:border-primary/50 transition-colors group cursor-pointer">
              <div className="aspect-video overflow-hidden">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <CardHeader>
                <div className="flex justify-between items-center mb-2">
                  <Badge variant="secondary" className="bg-white/10 hover:bg-white/20 text-white">{post.category}</Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar size={12} /> {post.date}
                  </span>
                </div>
                <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors">{post.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-muted-foreground">
                  {post.excerpt}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
