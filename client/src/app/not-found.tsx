import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-shell py-24 text-center">
      <p className="text-brand font-bold text-7xl">404</p>
      <h1 className="text-3xl font-bold mt-4">Page not found</h1>
      <p className="text-neutral/60 mt-3 max-w-md mx-auto">The page you&apos;re looking for doesn&apos;t exist or may have been moved.</p>
      <Link href="/" className="btn btn-brand mt-6">Back to Home</Link>
    </div>
  );
}
