/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/Container";

/* ================= BASE URL ================= */
function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
}

function getImageUrl(path?: string) {
  if (!path) return "/placeholder.webp";
  if (path.startsWith("http")) return path;
  return `${getBaseUrl()}${path}`;
}

/* ================= PAGE ================= */
export default async function NewsPage() {
  const API = `${getBaseUrl()}/api/news/published`;

  let posts: any[] = [];

  try {
    const res = await fetch(API, { cache: "no-store" });
    if (!res.ok) throw new Error("API error");
    posts = await res.json();
  } catch {
    return (
      <Container className="py-24 text-center text-red-600">
        Không thể tải tin tức.
      </Container>
    );
  }

  if (!posts.length) {
    return (
      <Container className="py-24 text-center">
        Chưa có bài viết nào.
      </Container>
    );
  }

  const [featured, ...rest] = posts;

  return (
    <Container className="py-14">
      {/* ================= HEADER ================= */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight">
          Tin tức & Sự kiện
        </h1>
        <p className="mt-3 text-gray-500 max-w-xl mx-auto">
          Cập nhật kiến thức, xu hướng và câu chuyện mới nhất về đồng hồ
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
        {/* ================= MAIN ================= */}
        <section className="space-y-12">
          {/* ===== FEATURED ===== */}
          <Link
            href={`/news/${featured._id}`}
            className="group block overflow-hidden rounded-3xl bg-white shadow-sm hover:shadow-lg transition"
          >
            <div className="relative h-[360px]">
              <Image
                src={getImageUrl(featured.image)}
                alt={featured.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="p-6">
              <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">
                Nổi bật
              </div>

              <h2 className="text-2xl font-bold leading-snug group-hover:underline">
                {featured.title}
              </h2>

              <p className="mt-3 text-gray-600 line-clamp-2">
                {featured.excerpt}
              </p>

              <div className="mt-4 text-sm text-gray-500">
                {new Date(featured.createdAt).toLocaleDateString("vi-VN")}
              </div>
            </div>
          </Link>

          {/* ===== LIST ===== */}
          <div className="space-y-8">
            {rest.map((p: any) => (
              <Link
                key={p._id}
                href={`/news/${p._id}`}
                className="group grid gap-6 sm:grid-cols-[220px_1fr] items-center"
              >
                <div className="relative h-40 overflow-hidden rounded-2xl bg-gray-100">
                  <Image
                    src={getImageUrl(p.image)}
                    alt={p.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div>
                  <h3 className="text-xl font-semibold leading-snug group-hover:underline">
                    {p.title}
                  </h3>

                  <div className="mt-1 text-xs text-gray-500">
                    {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                  </div>

                  <p className="mt-3 text-gray-600 line-clamp-3">
                    {p.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ================= SIDEBAR ================= */}
        <aside className="space-y-8">
          {/* Recent */}
          <div className="rounded-2xl bg-white shadow-sm p-6">
            <h4 className="mb-5 text-lg font-bold">Bài viết mới</h4>

            <ul className="space-y-5">
              {posts.slice(0, 5).map((p: any) => (
                <li key={p._id}>
                  <Link href={`/news/${p._id}`} className="group flex gap-4">
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-gray-100">
                      <Image
                        src={getImageUrl(p.image)}
                        alt={p.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div>
                      <div className="line-clamp-2 text-sm font-medium group-hover:underline">
                        {p.title}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Banner */}
          <div className="relative overflow-hidden rounded-2xl">
            <Image
              src="/img/1.webp"
              alt="Banner"
              width={400}
              height={300}
              className="w-full h-48 object-cover"
            />
          </div>
        </aside>
      </div>
    </Container>
  );
}
