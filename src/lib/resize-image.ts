const MAX_SIZE = 1600;

// 사진을 긴 변 1600px 이하의 JPG로 바꿉니다. (브라우저 전용)
// 새로 그리는 과정에서 촬영 위치 같은 숨은 정보도 사라집니다.
export async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d");
  if (!context) throw new Error("사진을 처리할 수 없는 브라우저입니다.");
  // JPG는 투명한 부분이 검게 나오므로 흰 바탕을 먼저 칠합니다.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("변환 실패"))),
      "image/jpeg",
      0.85,
    ),
  );
}
