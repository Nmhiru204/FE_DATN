"use client";

import Image from "next/image";
import Container from "./Container";
import React from "react";

function addRipple(e: React.MouseEvent<HTMLAnchorElement>) {
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  target.style.setProperty("--ripple-x", `${x}px`);
  target.style.setProperty("--ripple-y", `${y}px`);
}

export default function Hero() {
  return (
    <section className="bg-gradient-to-br from-orange-50 to-white">
      <Container className="flex flex-col items-center gap-6 py-10 text-center md:flex-row md:justify-between md:text-left">
        <div className="max-w-xl space-y-4">
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Mẫu đẹp hot – Xu hướng 2025
          </h1>

          <p className="text-gray-600">
            Sưu tập đồng hồ bán chạy nhất. Ưu đãi hấp dẫn cho mùa lễ.
          </p>

   <div className="flex gap-3">
  <a
    href="/products"
    className="btn-orange btn-press btn-ripple"
    onMouseDown={addRipple}
  >
    Mua ngay
  </a>

  <a
    href="#banchay"
    className="btn-orange btn-press btn-ripple"
    onMouseDown={addRipple}
  >
    Khám phá
  </a>
</div>



        </div>

        <Image
          src="/img/1.webp"
          alt="Hero"
          width={640}
          height={800}
          className="mx-auto h-auto w-full max-w-md rounded-3xl shadow-2xl"
          priority
        />
      </Container>
    </section>
  );
}
