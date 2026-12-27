export default function AboutPage() {
  return (
    <div className="container-shell py-12 max-w-4xl">
      <p className="text-brand font-semibold mb-1">About Bechedaw.com</p>
      <h1 className="text-4xl font-bold mb-6">A trusted marketplace for pre-owned goods</h1>
      <div className="prose max-w-none text-neutral/75 space-y-5">
        <p>Bechedaw.com is a community-driven buy-and-sell marketplace built to make second-hand trading safe, organized, and trustworthy. We replace the chaos of informal social media groups with a verified platform where real people can list, discover, and buy pre-owned products.</p>
        <p>Our platform focuses on trust: sellers are reviewed by admins, listings are moderated, payments are handled securely, and buyers can leave reviews after successful deliveries. This creates accountability for everyone in the community.</p>
        <div className="grid sm:grid-cols-3 gap-4 not-prose mt-8">
          <div className="card-soft p-5"><h3 className="font-semibold text-brand">Verified Sellers</h3><p className="text-sm text-neutral/65 mt-2">Admin approval before sellers can list products.</p></div>
          <div className="card-soft p-5"><h3 className="font-semibold text-brand">Moderated Listings</h3><p className="text-sm text-neutral/65 mt-2">Every listing is reviewed before going public.</p></div>
          <div className="card-soft p-5"><h3 className="font-semibold text-brand">Secure Payments</h3><p className="text-sm text-neutral/65 mt-2">Server-verified payments and transparent order tracking.</p></div>
        </div>
      </div>
    </div>
  );
}
