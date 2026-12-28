// 가격이 0원인 글에 붙이는 작은 무료나눔 표시입니다.
// 글 번호에 따라 디자인이 정해져서, 목록과 상세 화면이 같은 분위기가 됩니다.
// 색과 움직임은 globals.css의 .free-디자인이름 에 있습니다.
const DESIGNS = [
  { name: "aurora", icon: "🌙", bit: "✨", text: "별처럼 빛나는 마음을 드려요" },
  { name: "blossom", icon: "🌸", bit: "🌸", text: "꽃잎처럼 살포시 드려요" },
  { name: "gold", icon: "👑", bit: "✨", text: "귀한 물건, 귀한 분께" },
  { name: "neon", icon: "⚡", bit: "💜", text: "오늘의 주인공은 바로 당신" },
  { name: "rainbow", icon: "🎉", bit: "🎈", text: "0원! 그냥 가져가세요" },
  { name: "ocean", icon: "🐬", bit: "🫧", text: "시원하게 0원에 드려요" },
  { name: "forest", icon: "🍀", bit: "🍃", text: "행운과 함께 가져가세요" },
];

function designOf(postId: number) {
  return DESIGNS[postId % DESIGNS.length];
}

// 목록용 배지
export function FreeBadge({ postId }: { postId: number }) {
  const { name, icon } = designOf(postId);

  return (
    <span
      className={`free free-${name} inline-flex shrink-0 items-center gap-1 px-2.5 py-1 text-xs`}
    >
      {/* 작은 배지에서는 아이콘이 사라지지 않고 살랑이기만 합니다. */}
      <span
        aria-hidden
        className="free-bit"
        style={{ animationName: "free-sway" }}
      >
        {icon}
      </span>
      <span className="free-text">무료나눔</span>
    </span>
  );
}

// 상세 화면용 한 줄 띠. 오른쪽에 짧은 문구가 붙습니다.
export function FreeBanner({ postId }: { postId: number }) {
  const { name, icon, bit, text } = designOf(postId);

  return (
    <div
      className={`free free-${name} flex items-center justify-between gap-3 px-5 py-2.5`}
    >
      <p className="shrink-0 text-lg">
        <span aria-hidden>{icon} </span>
        <span className="free-text">무료나눔</span>
      </p>
      <p className="break-keep text-right text-sm font-bold">
        {text}{" "}
        <span aria-hidden className="free-bit">
          {bit}
        </span>
      </p>
    </div>
  );
}
