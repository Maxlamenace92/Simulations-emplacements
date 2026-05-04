import sharp from 'sharp';

/**
 * Génère un masque PNG noir avec un quadrilatère blanc défini par 4 points.
 * Le blanc indique la zone à modifier par l'IA, le noir les zones à préserver.
 */
export async function generateMask(
  width: number,
  height: number,
  corners: { x: number; y: number }[]
): Promise<Buffer> {
  const [P1, P2, P3, P4] = corners;

  // SVG : fond noir + polygone blanc
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="black"/>
      <polygon points="${P1.x},${P1.y} ${P2.x},${P2.y} ${P3.x},${P3.y} ${P4.x},${P4.y}" fill="white"/>
    </svg>
  `;

  const buffer = await sharp(Buffer.from(svg))
    .png()
    .toBuffer();

  return buffer;
}

/**
 * Compose le visuel client à l'intérieur de la zone P1-P4 sur la photo originale.
 * Cette étape pré-place le visuel avec la bonne perspective AVANT l'envoi à l'IA.
 * L'IA fera ensuite le travail d'harmonisation lumière/grain/intégration.
 */
export async function compositeVisual(
  basePhotoBuffer: Buffer,
  visualBuffer: Buffer,
  corners: { x: number; y: number }[],
  imageWidth: number,
  imageHeight: number
): Promise<Buffer> {
  const [P1, P2, P3, P4] = corners;

  // Calculer la bounding box de la zone
  const minX = Math.min(P1.x, P2.x, P3.x, P4.x);
  const maxX = Math.max(P1.x, P2.x, P3.x, P4.x);
  const minY = Math.min(P1.y, P2.y, P3.y, P4.y);
  const maxY = Math.max(P1.y, P2.y, P3.y, P4.y);
  const zoneWidth = maxX - minX;
  const zoneHeight = maxY - minY;

  // Redimensionner le visuel à la taille de la bounding box de la zone
  const resizedVisual = await sharp(visualBuffer)
    .resize(zoneWidth, zoneHeight, { fit: 'fill' })
    .toBuffer();

  // Composer sur la photo originale
  const composed = await sharp(basePhotoBuffer)
    .composite([
      {
        input: resizedVisual,
        left: minX,
        top: minY,
      },
    ])
    .jpeg({ quality: 92 })
    .toBuffer();

  return composed;
}
