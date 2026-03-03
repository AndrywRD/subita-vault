import { redirect } from "next/navigation";

export default function LegacyVideoDetailPage({ params }: { params: { slug: string } }) {
  redirect(`/v/${params.slug}`);
}
