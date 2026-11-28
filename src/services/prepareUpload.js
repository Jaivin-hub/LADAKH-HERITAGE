// Keep each multipart request below common reverse-proxy upload limits.
const TARGET_BYTES = 800 * 1024;
export async function prepareUpload(file) {
  if (file.size <= TARGET_BYTES) return file;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 40000000)
      throw new Error('Choose an image under 40 megapixels.');
    const canvas = document.createElement('canvas');
    let scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Unable to prepare this image in your browser.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
      if (blob && blob.size <= TARGET_BYTES) {
        const extension = blob.type === 'image/webp' ? 'webp' : 'png';
        return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + extension, {
          type: blob.type,
        });
      }
      scale *= 0.75;
    }
    throw new Error('This image could not be reduced for upload. Please choose a smaller image.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
