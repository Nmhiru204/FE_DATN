/* eslint-disable @typescript-eslint/no-explicit-any */
import Container from "@/components/Container";
import Image from "next/image";
import { notFound } from "next/navigation";

export default async function NewsDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const res = await fetch(`http://localhost:5000/api/news/${params.id}`, {
    cache: "no-store",
  });

  if (!res.ok) return notFound();

  const post = await res.json();

  return (
    <Container className="py-14">
      <article className="mx-auto max-w-3xl">
        {/* ================= HEADER ================= */}
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            {post.title}
          </h1>

          <div className="mt-4 text-sm text-gray-500">
            {new Date(post.createdAt).toLocaleDateString("vi-VN")}
            {" • "}
            <span className="italic">{post.author}</span>
          </div>
        </header>

        {/* ================= IMAGE ================= */}
        <div className="relative mb-10 h-[420px] overflow-hidden rounded-3xl bg-gray-100">
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* ================= CONTENT ================= */}
        <div className="prose prose-lg max-w-none prose-headings:font-bold prose-img:rounded-xl">
          <div dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>
      </article>
    </Container>
  );
}
