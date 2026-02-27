import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl font-bold mb-8" data-testid="text-privacy-title">Privacy Policy</h1>
          
          <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
            <p className="text-lg">Last updated: December 2025</p>
            
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Information We Collect</h2>
              <p>When you use our services or visit our website, we may collect personal information such as your name, email address, phone number, and project details that you provide through our booking and contact forms.</p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Respond to your inquiries and booking requests</li>
                <li>Provide our photography and videography services</li>
                <li>Send you updates about your projects</li>
                <li>Improve our services and website experience</li>
                <li>Send newsletters if you have subscribed</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Data Protection</h2>
              <p>We implement appropriate security measures to protect your personal information. Your data is stored securely and is only accessible to authorized team members who need it to perform their duties.</p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Your Rights</h2>
              <p>You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Access your personal data</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Unsubscribe from our newsletter at any time</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Contact Us</h2>
              <p>If you have any questions about this Privacy Policy, please contact us through our contact page or email us directly.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
