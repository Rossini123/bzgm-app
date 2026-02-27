import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl font-bold mb-8" data-testid="text-terms-title">Terms of Service</h1>
          
          <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
            <p className="text-lg">Last updated: December 2025</p>
            
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Services</h2>
              <p>Business Zone Global Media provides professional photography, videography, drone coverage, and editing services. By booking our services, you agree to these terms and conditions.</p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Bookings & Payments</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>All bookings require confirmation from our team</li>
                <li>A deposit may be required to secure your booking date</li>
                <li>Final payment is due upon completion of services unless otherwise agreed</li>
                <li>Cancellations must be made at least 48 hours in advance for a full refund</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Intellectual Property</h2>
              <p>All photographs, videos, and creative content produced by Business Zone Global Media remain our intellectual property until full payment is received. Upon payment, clients receive a license to use the content for personal or specified commercial purposes.</p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Usage Rights</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>We reserve the right to use produced content for portfolio and marketing purposes</li>
                <li>Clients may request exclusivity for an additional fee</li>
                <li>Credit must be given when sharing content on social media</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Liability</h2>
              <p>While we take every precaution to ensure the safety of our equipment and team, Business Zone Global Media is not liable for circumstances beyond our control that may affect the delivery of services, including but not limited to weather conditions, venue restrictions, or equipment failure.</p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Changes to Terms</h2>
              <p>We reserve the right to update these terms at any time. Continued use of our services after changes constitutes acceptance of the new terms.</p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-foreground">Contact</h2>
              <p>For questions about these Terms of Service, please reach out through our contact page.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
