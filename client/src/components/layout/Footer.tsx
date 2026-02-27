import { useState } from "react";
import { Link } from "wouter";
import { Instagram, Youtube, Twitter, Facebook, Check, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery } from "@tanstack/react-query";

interface SiteContent {
  id: string;
  sectionKey: string;
  content: string;
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const { data: footerContent = [] } = useQuery<SiteContent[]>({
    queryKey: ["site-content", "footer"],
    queryFn: async () => {
      const response = await fetch("/api/site-content/category/footer");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const getSocialLink = (key: string): string => {
    const content = footerContent.find(c => c.sectionKey === key);
    return content?.content || "#";
  };

  const socialLinks = {
    facebook: getSocialLink("social_facebook"),
    instagram: getSocialLink("social_instagram"),
    youtube: getSocialLink("social_youtube"),
    twitter: getSocialLink("social_twitter"),
    linkedin: getSocialLink("social_linkedin"),
  };

  const newsletterMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to subscribe");
      }
      return response.json();
    },
    onSuccess: () => {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    },
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      newsletterMutation.mutate(email);
    }
  };

  return (
    <footer className="bg-background border-t border-white/10 pt-16 pb-8" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <h3 className="font-serif text-2xl font-bold mb-4">
              BZ<span className="text-primary">GM</span>
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Stories Worth Telling.<br/>Moments Worth Keeping.
            </p>
            <div className="flex space-x-4">
              <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-instagram"><Instagram size={20} /></a>
              <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-youtube"><Youtube size={20} /></a>
              <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-twitter"><Twitter size={20} /></a>
              <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-facebook"><Facebook size={20} /></a>
              <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-linkedin"><Linkedin size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold mb-6 text-foreground">Services</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/services" className="hover:text-primary transition-colors">Videography</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">Photography</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">Drone Coverage</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">Editing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold mb-6 text-foreground">Company</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/portfolio" className="hover:text-primary transition-colors">Our Portfolio</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">The Lens Blog</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold mb-6 text-foreground">Newsletter</h4>
            {subscribed ? (
              <div className="flex items-center gap-2 text-green-500 text-sm">
                <Check size={16} />
                <span>Successfully subscribed!</span>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  Subscribe to get the latest updates and photography tips.
                </p>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input 
                    type="email"
                    placeholder="Email address" 
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    data-testid="input-newsletter-email"
                  />
                  <Button 
                    type="submit" 
                    variant="default"
                    disabled={newsletterMutation.isPending}
                    data-testid="button-subscribe-newsletter"
                  >
                    {newsletterMutation.isPending ? "..." : "Subscribe"}
                  </Button>
                </form>
              </>
            )}
            {newsletterMutation.isError && (
              <p className="text-xs text-red-500 mt-2">
                {newsletterMutation.error.message}
              </p>
            )}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground">
          <p>© 2025 Business Zone Global Media. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/admin/login" className="hover:text-white transition-colors">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
