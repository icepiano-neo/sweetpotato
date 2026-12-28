// 가격이 0원인 글에 붙이는 화려한 무료나눔 문구입니다.
// 글 번호에 따라 디자인이 정해져서, 목록과 상세 화면이 같은 분위기가 됩니다.
// 색과 움직임은 globals.css의 .free-디자인이름 에 있습니다.
const DESIGNS = [
  { name: "aurora", icon: "🌙", bits: ["✨", "⭐"], text: "별처럼 빛나는 마음을 드려요" },
  { name: "blossom", icon: "🌸", bits: ["🌸", "💮"], text: "꽃잎처럼 살포시 드려요" },
  { name: "gold", icon: "👑", bits: ["✨", "💛"], text: "귀한 물건, 귀한 분께" },
  { name: "neon", icon: "⚡", bits: ["💜", "⚡"], text: "오늘의 주인공은 바로 당신" },
  { name: "rainbow", icon: "🎉", bits: ["🎈", "✨"], text: "0원! 그냥 가져가세요" },
  { name: "ocean", icon: "🐬", bits: ["🫧", "💧"], text: "시원하게 0원에 드려요" },
  { name: "forest", icon: "🍀", bits: ["🍃", "🌿"], text: "행운과 함께 가져가세요" },
];

const PLACES = [
  "left-[4%] top-3 text-2xl",
  "left-[15%] bottom-3 text-xl",
  "left-[28%] top-2 text-lg",
  "right-[28%] bottom-2 text-lg",
  "right-[15%] top-3 text-xl",
  "right-[4%] bottom-3 text-2xl",
];

function designOf(postId: number) {
  return DESIGNS[postId % DESIGNS.length];
}

// 목록용 작은 배지
export function FreeBadge({ postId }: { postId: number }) {
  const { name, icon, bits } = designOf(postId);

  return (
    <span
      className={`free free-${name} inline-flex items-center gap-2 px-4 py-1.5 text-lg`}
    >
      <span aria-hidden>{icon}</span>
      <span className="free-text">무료나눔</span>
      <span aria-hidden className="free-bit text-base">
        {bits[0]}
      </span>
    </span>
  );
}

// 상세 화면용 큰 배너
export function FreeBanner({ postId }: { postId: number }) {
  const { name, icon, bits, text } = designOf(postId);

  return (
    <div
      className={`free free-${name} relative overflow-hidden px-6 py-10 text-center`}
    >
      <div aria-hidden>
        {PLACES.map((place, index) => (
          <span
            key={place}
            className={`free-bit absolute ${place}`}
            style={{ animationDelay: `${index * -0.6}s` }}
          >
            {bits[index % bits.length]}
          </span>
        ))}
      </div>
      <p className="relative text-4xl sm:text-5xl">
        <span aria-hidden>{icon} </span>
        <span className="free-text">무료나눔</span>
      </p>
      <p className="relative mt-4 text-lg font-bold">{text}</p>
    </div>
  );
}
