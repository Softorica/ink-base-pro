export function imageFromFile(file: File) {
  return {
    id: crypto.randomUUID(),
    name: file.name,
    previewUrl: URL.createObjectURL(file),
    alt: file.name,
  };
}
