// 글 제목을 보고 분류(인간/생물/기타)와 기본 이미지를 고르는 규칙입니다.
export const CATEGORIES = {
  human: "인간",
  living: "생물",
  other: "기타",
} as const;

export type Category = keyof typeof CATEGORIES;

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && Object.hasOwn(CATEGORIES, value);
}

type Kind = {
  // public/defaults 폴더에 있는 이미지 이름
  image: string;
  category: Category;
  // 띄어쓰기로 구분한 낱말들. 영어는 소문자로 적습니다.
  words: string;
};

// 새 낱말을 추가하고 싶으면 알맞은 줄의 words에 적으면 됩니다.
const KINDS: Kind[] = [
  // 인간
  {
    image: "people",
    category: "human",
    words:
      "남친 여친 남자친구 여자친구 친구 남편 아내 와이프 애인 신랑 신부 동생 언니 오빠 누나 아들 딸 엄마 아빠 할머니 할아버지 아기 아이 사람 인간 가족 직원 알바생 선생님",
  },

  // 생물
  { image: "mackerel", category: "living", words: "고등어 생선 물고기 삼치 꽁치 참치 연어 광어 우럭 조기 굴비 갈치속젓 멸치 명태 동태 대구살 장어" },
  { image: "hairtail", category: "living", words: "갈치" },
  { image: "shrimp", category: "living", words: "새우 대하 랍스터 가재" },
  { image: "abalone", category: "living", words: "전복 소라" },
  { image: "crab", category: "living", words: "게 꽃게 대게 홍게 킹크랩 게장" },
  { image: "oyster", category: "living", words: "굴 생굴 석화" },
  { image: "squid", category: "living", words: "오징어 문어 낙지 쭈꾸미 주꾸미 한치" },
  { image: "clam", category: "living", words: "바지락 조개 홍합 꼬막 가리비 해산물" },
  { image: "fruit", category: "living", words: "과일 사과 귤 감귤 한라봉 포도 딸기 수박 참외 복숭아 바나나 망고 블루베리 토마토" },
  { image: "vegetable", category: "living", words: "야채 채소 고구마 감자 당근 양파 마늘 배추 상추 오이 호박 브로콜리 옥수수 버섯 대파 고추" },
  { image: "meat", category: "living", words: "고기 소고기 돼지고기 닭고기 한우 삼겹살 목살 갈비" },
  { image: "plant", category: "living", words: "꽃 화분 식물 다육이 선인장 나무 묘목 몬스테라 꽃다발" },
  { image: "dog", category: "living", words: "강아지 멍멍이 반려견" },
  { image: "cat", category: "living", words: "고양이 냥이 반려묘" },
  { image: "tiger", category: "living", words: "호랑이" },
  { image: "rabbit", category: "living", words: "토끼" },
  { image: "hamster", category: "living", words: "햄스터" },
  { image: "etc", category: "living", words: "동물 사자 곰 여우 늑대 코끼리 기린 원숭이 돼지 오리 병아리 앵무새 거북이 금붕어 열대어 장수풍뎅이 사슴벌레" },

  // 기타
  { image: "dog", category: "other", words: "사료 개껌 애견용품 강아지용품 배변패드 목줄" },
  { image: "cat", category: "other", words: "캣타워 스크래쳐 고양이모래 고양이용품" },
  { image: "bicycle", category: "other", words: "자전거 킥보드 mtb" },
  { image: "car", category: "other", words: "차 자동차 중고차 승용차 suv 타이어 블랙박스" },
  { image: "camera", category: "other", words: "카메라 필름 렌즈 dslr" },
  { image: "laptop", category: "other", words: "노트북 맥북 그램 태블릿 아이패드 컴퓨터 키보드 마우스" },
  { image: "monitor", category: "other", words: "모니터" },
  { image: "phone", category: "other", words: "휴대폰 핸드폰 스마트폰 아이폰 갤럭시 충전기 보조배터리" },
  { image: "headphones", category: "other", words: "헤드폰 헤드셋 이어폰 에어팟 버즈 스피커" },
  { image: "tv", category: "other", words: "tv 티비 텔레비전" },
  { image: "fridge", category: "other", words: "냉장고 냉동고 전자레인지 에어프라이어 오븐" },
  { image: "washer", category: "other", words: "세탁기 건조기" },
  { image: "game", category: "other", words: "게임 게임기 닌텐도 스위치 플스 플레이스테이션 엑스박스 ps4 ps5" },
  { image: "chair", category: "other", words: "의자 스툴" },
  { image: "sofa", category: "other", words: "소파 쇼파" },
  { image: "desk", category: "other", words: "책상 테이블 식탁 탁자 책장 서랍장 옷장 가구" },
  { image: "bed", category: "other", words: "침대 매트리스 이불 베개 토퍼" },
  { image: "lamp", category: "other", words: "조명 스탠드 전등 램프 무드등" },
  { image: "cup", category: "other", words: "컵 머그 머그컵 텀블러 그릇 접시 냄비 프라이팬 커피" },
  { image: "book", category: "other", words: "책 도서 만화책 동화책 소설 소설책 문제집 교재 전집 잡지" },
  { image: "clothes", category: "other", words: "옷 아기옷 겨울옷 자켓 재킷 점퍼 패딩 코트 셔츠 티셔츠 니트 맨투맨 후드 청바지 바지 치마 원피스 의류 한복 모자" },
  { image: "shoes", category: "other", words: "신발 운동화 구두 부츠 샌들 슬리퍼 스니커즈" },
  { image: "bag", category: "other", words: "가방 백팩 핸드백 지갑 캐리어 에코백 파우치" },
  { image: "watch", category: "other", words: "시계 애플워치 워치" },
  { image: "cosmetics", category: "other", words: "화장품 립스틱 향수 쿠션팩트 마스크팩 선크림 로션" },
  { image: "toy", category: "other", words: "인형 장난감 레고 피규어 블록" },
  { image: "guitar", category: "other", words: "기타 통기타 우쿨렐레 베이스기타" },
  { image: "piano", category: "other", words: "피아노 건반 키보드피아노" },
  { image: "ball", category: "other", words: "축구공 농구공 공 운동기구 아령 덤벨 골프채" },
  { image: "tent", category: "other", words: "텐트 캠핑 캠핑의자 침낭 타프" },
];

const WORDS = KINDS.flatMap((kind) =>
  kind.words.split(" ").map((word) => ({ word, kind })),
);

// 제목에서 아는 낱말을 찾습니다. 여러 개면 가장 뒤에 나온 것을 고릅니다.
// 우리말은 뒤쪽 낱말이 물건 이름인 경우가 많아서예요. (예: 강아지 옷 → 옷)
function findKind(title: string): Kind | null {
  const text = title.normalize("NFC").toLowerCase();
  let best: { end: number; length: number; kind: Kind } | null = null;

  for (const { word, kind } of WORDS) {
    const end = findEnd(text, word);
    if (end < 0) continue;
    if (
      !best ||
      end > best.end ||
      (end === best.end && word.length > best.length)
    ) {
      best = { end, length: word.length, kind };
    }
  }
  return best?.kind ?? null;
}

// 낱말이 끝나는 위치를 돌려줍니다. 없으면 -1입니다.
function findEnd(text: string, word: string) {
  if (word.length > 1) {
    const start = text.lastIndexOf(word);
    return start < 0 ? -1 : start + word.length;
  }
  // "굴"이 "얼굴"에서 걸리지 않도록, 한 글자는 따로 띄어 쓴 경우만 찾습니다.
  const match = text.match(new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, "u"));
  return match ? match.index! + 1 : -1;
}

export function categoryOf(title: string): Category {
  return findKind(title)?.category ?? "other";
}

// 제목에 딱 맞는 기본 이미지가 있는지 확인합니다.
export function hasMatchingImage(title: string) {
  const kind = findKind(title);
  return kind !== null && kind.image !== "etc";
}

// 사진이 없는 글에 보여줄 기본 이미지입니다. 맞는 것이 없으면 벼룩시장 사진입니다.
export function defaultImage(title: string) {
  return `/defaults/${findKind(title)?.image ?? "etc"}.jpg`;
}
