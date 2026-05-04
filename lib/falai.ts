import * as fal from '@fal-ai/serverless-client';

fal.config({
  credentials: process.env.FAL_KEY,
});

/**
 * Appelle Flux Fill Pro via fal.ai pour faire l'inpainting.
 * - image_url : la photo composée (visuel pré-placé sur la zone)
 * - mask_url  : le masque (zone blanche = à modifier)
 * - prompt    : description de ce qui doit apparaître dans la zone
 *
 * Flux Fill Pro préserve parfaitement les zones noires du masque
 * et harmonise la zone blanche avec le contexte visuel.
 */
export async function generateInpainting(params: {
  imageDataUrl: string;
  maskDataUrl: string;
  prompt: string;
}): Promise<string> {
  const result: any = await fal.subscribe('fal-ai/flux-pro/v1/fill', {
    input: {
      image_url: params.imageDataUrl,
      mask_url: params.maskDataUrl,
      prompt: params.prompt,
      num_inference_steps: 28,
      guidance_scale: 30,
      safety_tolerance: '6',
      output_format: 'jpeg',
    },
    logs: false,
  });

  return result.images[0].url;
}

/**
 * Construit le prompt final à partir d'une calibration et d'une note utilisateur.
 */
export function buildPrompt(calibration: any, userNote?: string): string {
  const c = calibration;
  const lighting = c.couche_03_lumiere;
  const surface = c.couche_04_surface;
  const semantic = c.couche_07_semantique.description;

  const parts = [
    `An advertising visual seamlessly integrated on a ${surface.type_label}, displayed on the gable wall of an outdoor billboard location.`,
    `Lighting: ${lighting.azimut_label} sunlight, elevation ${lighting.elevation_deg}°, color temperature ${lighting.temperature_kelvin}K, ${lighting.diffusion_note}.`,
    `Material: ${surface.type_label}, matte finish (reflectivity ${surface.reflectivite}), opaque, slight visible mesh texture.`,
    `Apply realistic perspective transformation matching the existing surface angle.`,
    `Preserve all surrounding photographic elements unchanged.`,
    `Context: ${semantic}`,
  ];

  if (userNote && userNote.trim()) {
    parts.push(`Additional creative direction: ${userNote.trim()}`);
  }

  parts.push(
    `Photorealistic rendering, no flat sticker look, no glossy artifacts, no oversaturation.`
  );

  return parts.join(' ');
}
