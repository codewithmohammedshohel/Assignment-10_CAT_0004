import { redirect } from "next/navigation";

export default async function CategoryDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ name?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const name = sp?.name ? `&name=${encodeURIComponent(sp.name)}` : "";
  redirect(`/listings?category=${id}${name}`);
}
