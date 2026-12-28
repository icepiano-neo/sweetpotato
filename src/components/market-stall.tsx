import type { ReactNode } from "react";

const CRATES = [
  { name: "고구마", emoji: "🍠" },
  { name: "당근", emoji: "🥕" },
  { name: "토마토", emoji: "🍅" },
  { name: "브로콜리", emoji: "🥦" },
  { name: "옥수수", emoji: "🌽" },
];

// 첫 화면 맨 위의 야채 코너. 차양과 상자는 장식이라 화면 낭독기는 건너뜁니다.
export function MarketStall({ children }: { children: ReactNode }) {
  return (
    <section className="mb-8">
      <div aria-hidden className="relative z-10 flex drop-shadow-md">
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className={`h-14 flex-1 rounded-b-full ${
              index % 2 === 0 ? "bg-green-700" : "bg-green-50"
            }`}
          />
        ))}
      </div>

      <div className="-mt-7 rounded-b-xl bg-amber-50 pt-12">
        <div className="flex items-center justify-between gap-4 px-5">
          {children}
        </div>

        <ul
          aria-hidden
          className="mt-6 grid grid-cols-3 gap-3 px-5 sm:grid-cols-5"
        >
          {CRATES.map(({ name, emoji }, index) => (
            <li key={name} className={index > 2 ? "hidden sm:block" : undefined}>
              <div className="flex flex-col items-center text-2xl leading-none sm:text-3xl">
                <span className="-mb-2">{emoji}</span>
                <span className="-mb-3 flex -space-x-2 sm:-space-x-1">
                  <span>{emoji}</span>
                  <span>{emoji}</span>
                  <span>{emoji}</span>
                </span>
              </div>
              {/* 나무 상자 */}
              <div className="relative flex h-14 items-center justify-center rounded-t-sm border-x-4 border-amber-900 bg-[repeating-linear-gradient(#b45309_0_16px,#92400e_16px_19px)]">
                <span className="rounded bg-white px-2 py-0.5 text-sm font-bold text-green-900">
                  {name}
                </span>
              </div>
            </li>
          ))}
        </ul>
        {/* 선반 */}
        <div aria-hidden className="h-4 rounded-b-xl bg-amber-950" />
      </div>
    </section>
  );
}
