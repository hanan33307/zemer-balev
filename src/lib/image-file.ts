// Shrinks a picture chosen from the computer until it is small enough to keep with the settings.
const WIDTHS = [600, 450, 320, 220];
const LIMIT = 300_000;

function load(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => {
      resolve(image);
    });
    image.addEventListener("error", () => {
      reject(new Error("unreadable picture"));
    });
    image.src = source;
  });
}

export async function imageToDataUrl(file: Blob): Promise<string> {
  const address = URL.createObjectURL(file);
  try {
    const image = await load(address);
    for (const width of WIDTHS) {
      const scale = Math.min(1, width / image.width);
      const canvas = globalThis.document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      // PNG keeps a see-through background.
      const result = canvas.toDataURL("image/png");
      if (result.length <= LIMIT) {
        return result;
      }
    }
    throw new Error("picture too large");
  } finally {
    URL.revokeObjectURL(address);
  }
}
