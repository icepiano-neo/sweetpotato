"use client";

// Osmo(https://www.osmo.supply/)의 Parallax Scrolling을 SweetPotato에 맞게 고쳤습니다.
// 스크롤하면 하늘, 산, 제목, 언덕이 서로 다른 속도로 움직여 깊이가 느껴집니다.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Image from "next/image";
import { useEffect, useRef } from "react";

// 숫자가 클수록 화면에 오래 머물러서 더 멀리 있는 것처럼 보입니다.
const SPEEDS = { sky: 70, mountains: 55, title: 40, hills: 10 };

type Props = {
  title: string;
  subtitle?: string;
  // 안쪽 화면에서는 낮은 띠 모양으로 씁니다.
  compact?: boolean;
};

export function ParallaxComponent({ title, subtitle, compact = false }: Props) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    // 기기에서 "동작 줄이기"를 켠 사람에게는 움직이지 않는 화면을 보여줍니다.
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      for (const [layer, yPercent] of Object.entries(SPEEDS)) {
        timeline.to(
          root.querySelectorAll(`[data-layer="${layer}"]`),
          { yPercent, ease: "none" },
          0,
        );
      }

      // Lenis는 마우스 휠 스크롤을 부드럽게 만듭니다.
      const lenis = new Lenis();
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      // 다른 화면으로 떠나면 정리합니다. 타임라인은 GSAP이 알아서 되돌립니다.
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, []);

  const heading = (
    <div
      data-layer="title"
      className={`absolute inset-0 flex flex-col items-center px-5 text-center text-white ${
        compact ? "justify-center pt-16" : "pt-[19svh]"
      }`}
    >
      {subtitle && (
        <p className="break-keep text-lg font-bold drop-shadow-md sm:text-2xl">
          {subtitle}
        </p>
      )}
      <h1
        className={`break-keep font-black leading-none tracking-tighter drop-shadow-lg ${
          compact ? "text-4xl sm:text-6xl" : "text-[clamp(3.5rem,15vw,13rem)]"
        }`}
      >
        {title}
      </h1>
    </div>
  );

  return (
    <section
      ref={rootRef}
      // 반투명한 헤더(높이 4rem) 아래까지 그림이 이어지게 끌어올립니다.
      className={`relative -mt-16 w-full shrink-0 ${
        compact ? "h-64 sm:h-80" : "h-[100svh] min-h-[34rem]"
      }`}
    >
      <div className="absolute inset-0 overflow-hidden">
        <Layer name="sky" compact={compact} />
        <Layer name="mountains" compact={compact} />
        {!compact && heading}
        <Layer name="hills" compact={compact} />
        {compact && heading}
      </div>

      {/* 아래 내용과 자연스럽게 이어지는 크림색 언덕. 경계선이 보이지 않게 조금 내려 덮습니다. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 -bottom-0.5 w-full fill-cream ${
          compact ? "h-10" : "h-28"
        }`}
      >
        <path d="M0 70 C 260 10 520 0 760 34 S 1230 96 1440 40 V120 H0 Z" />
      </svg>
    </section>
  );
}

function Layer({
  name,
  compact,
}: {
  name: "sky" | "mountains" | "hills";
  compact: boolean;
}) {
  return (
    <div data-layer={name} className="absolute inset-0 will-change-transform">
      <Image
        src={`/parallax/${name}.webp`}
        alt=""
        fill
        preload
        // 세로로 긴 화면에서는 그림이 화면보다 넓게 펼쳐집니다.
        sizes={compact ? "100vw" : "max(100vw, 153vh)"}
        className={`object-cover ${compact ? "object-[50%_42%]" : ""}`}
      />
    </div>
  );
}
