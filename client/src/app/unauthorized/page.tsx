import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="container-shell py-24 text-center">
      <p className="text-error font-bold text-6xl">403</p>
      <h1 className="text-3xl font-bold mt-4">Unauthorized Access</h1>
      <p className="text-neutral/60 mt-3 max-w-md mx-auto">You don&apos;t have permission to view this page. Please log in with the correct account.</p>
      <div className="flex gap-3 justify-center mt-6">
        <Link href="/" className="btn btn-brand">Go Home</Link>
        <Link href="/login" className="btn btn-outline">Login</Link>
      </div>
    </div>
  );
}
