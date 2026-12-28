"use client";

// 21st.dev의 Scroll Morph Hero를 제품 목록에 맞게 고쳤습니다.
// 흩어진 카드가 한 줄 → 원 → 아래쪽 무지개 모양으로 바뀌고, 스크롤하면 한 장씩 넘어갑니다.
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SoldOverlay, StatusBadge } from "@/components/status-badge";
import type { PostStatus } from "@/lib/post-status";

export type MorphItem = {
  id: number;
  title: string;
  price: string;
  image: string;
  status: PostStatus;
};

type Phase = "scatter" | "line" | "circle";
type Target = {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  opacity: number;
};

const SPRING = { stiffness: 60, damping: 20 };
// 무지개 모양에서 카드가 펼쳐지는 각도
const SPREAD = 130;
// 스크롤의 앞 30%는 모양을 바꾸고, 나머지는 카드를 넘기는 데 씁니다.
const MORPH_END = 0.3;

const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function ScrollMorphList({ items }: { items: MorphItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [phase, setPhase] = useState<Phase>("scatter");
  const [morph, setMorph] = useState(0);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // 화면에 들어왔을 때 카드가 모이기 시작합니다.
  const inView = useInView(stageRef, { once: true, amount: 0.3 });
  useEffect(() => {
    if (!inView) return;
    const line = setTimeout(() => setPhase("line"), 100);
    const circle = setTimeout(() => setPhase("circle"), 1300);
    return () => {
      clearTimeout(line);
      clearTimeout(circle);
    };
  }, [inView]);

  // 휠을 가로채지 않고 실제 페이지 스크롤 위치를 읽습니다. (헤더 높이 64px)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 64px", "end end"],
  });
  const smoothMorph = useSpring(
    useTransform(scrollYProgress, [0, MORPH_END], [0, 1]),
    SPRING,
  );
  const smoothTurn = useSpring(
    useTransform(scrollYProgress, [MORPH_END, 0.95], [0, 1]),
    SPRING,
  );
  useMotionValueEvent(smoothMorph, "change", setMorph);
  useMotionValueEvent(smoothTurn, "change", setTurn);

  const count = items.length;
  const isMobile = size.width < 768;
  const card = isMobile
    ? { width: 64, height: 90 }
    : { width: 92, height: 128 };
  const position = Math.min(Math.max(turn, 0), 1) * (count - 1);
  const active = items[Math.round(position)];

  function targetOf(index: number): Target {
    if (phase === "scatter") {
      // 서버와 브라우저의 결과가 같도록, 무작위 대신 번호로 자리를 정합니다.
      return {
        x: Math.sin(index * 12.9) * 600,
        y: Math.cos(index * 78.2) * 350,
        rotate: Math.sin(index * 37.7) * 90,
        scale: 0.6,
        opacity: 0,
      };
    }
    if (phase === "line") {
      const gap = Math.min(card.width + 10, size.width / count);
      return {
        x: (index - (count - 1) / 2) * gap,
        y: 0,
        rotate: 0,
        scale: 1,
        opacity: 1,
      };
    }

    const circleAngle = (index / count) * 360 - 90;
    const circleRadius = Math.min(
      Math.min(size.width, size.height) * 0.36,
      330,
    );

    const arcRadius =
      Math.min(size.width, size.height * 1.5) * (isMobile ? 1.6 : 1.1);
    const arcTop = size.height * (isMobile ? 0.14 : 0.16);
    const step = SPREAD / Math.max(count - 1, 1);
    // 지금 차례인 카드가 무지개의 꼭대기(-90도)에 옵니다.
    const arcAngle = -90 + (index - position) * step;

    return {
      x: mix(
        Math.cos(radians(circleAngle)) * circleRadius,
        Math.cos(radians(arcAngle)) * arcRadius,
        morph,
      ),
      y: mix(
        Math.sin(radians(circleAngle)) * circleRadius,
        Math.sin(radians(arcAngle)) * arcRadius + arcRadius + arcTop,
        morph,
      ),
      rotate: mix(circleAngle + 90, arcAngle + 90, morph),
      scale: mix(1, isMobile ? 1.7 : 1.9, morph),
      opacity: 1,
    };
  }

  return (
    // 같은 물건이 바로 아래 목록에 모두 있으므로 화면 낭독기와 Tab 키는 건너뜁니다.
    // "동작 줄이기"를 켠 사람에게는 이 구간을 보여주지 않습니다.
    <section
      ref={sectionRef}
      aria-hidden
      className="relative h-[320vh] w-full motion-reduce:hidden"
    >
      <div
        ref={stageRef}
        className="sticky top-16 flex h-[calc(100svh-4rem)] items-center justify-center overflow-hidden"
      >
        <div
          className="pointer-events-none absolute px-6 text-center"
          style={{ opacity: Math.max(0, 1 - morph * 2) }}
        >
          <div
            className={`transition-opacity duration-700 ${
              phase === "circle" ? "opacity-100" : "opacity-0"
            }`}
          >
            <p className="mx-auto max-w-32 break-keep text-xl font-black sm:max-w-none tracking-tight sm:text-4xl">
              어떤 물건이 있을까요?
            </p>
            <p className="mt-2 text-sm font-bold text-stone-500">
              스크롤해서 둘러보세요
            </p>
          </div>
        </div>

        <div
          className="pointer-events-none absolute top-[9%] flex max-w-2xl flex-col items-center px-6 text-center"
          style={{ opacity: Math.min(Math.max((morph - 0.8) * 5, 0), 1) }}
        >
          <StatusBadge status={active.status} />
          <p className="mt-3 line-clamp-2 break-keep pb-2 text-3xl font-black tracking-tight sm:text-5xl">
            {active.title}
          </p>
          <p className="mt-1 text-xl font-bold text-brand sm:text-2xl">
            {active.price}
          </p>
        </div>

        {items.map((item, index) => (
          <motion.div
            key={item.id}
            className="absolute"
            style={{ ...card, perspective: 1000 }}
            initial={false}
            animate={targetOf(index)}
            transition={{ type: "spring", stiffness: 60, damping: 16 }}
          >
            <FlipCard item={item} />
          </motion.div>
        ))}

        {/* #posts 링크를 쓰면 상세 화면에서 뒤로 가기가 안 되어, 스크롤만 옮깁니다. */}
        <button
          type="button"
          tabIndex={-1}
          onClick={() =>
            document
              .getElementById("posts")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="absolute bottom-5 z-10 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-brand-dark"
        >
          전체 목록 바로 보기 ↓
        </button>
      </div>
    </section>
  );
}

// 마우스를 올리면 뒤집혀서 이름과 가격이 보입니다. 누르면 상세 화면으로 갑니다.
function FlipCard({ item }: { item: MorphItem }) {
  return (
    <Link
      href={`/posts/${item.id}`}
      tabIndex={-1}
      className="group block h-full w-full"
    >
      <div className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
        <div className="absolute inset-0 overflow-hidden rounded-xl bg-stone-200 shadow-lg [backface-visibility:hidden]">
          <Image
            src={item.image}
            alt=""
            fill
            sizes="180px"
            className="object-cover"
          />
          {item.status === "sold" && <SoldOverlay className="text-sm" />}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-xl bg-brand p-2 text-center text-white shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="line-clamp-3 break-words text-[10px] font-bold leading-tight">
            {item.title}
          </p>
          <p className="mt-1 text-[10px]">{item.price}</p>
        </div>
      </div>
    </Link>
  );
}
