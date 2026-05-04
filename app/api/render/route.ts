import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { generateMask, compositeVisual } from '@/lib/imageProcessing';
import { generateInpainting, buildPrompt } from '@/lib/falai';

export const maxDuration = 120;
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    // Vérifier la clé API
    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: 'FAL_KEY non configurée. Ajoute-la dans .env.local ou dans les variables Vercel.' },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const emplacementId = formData.get('emplacementId') as string;
    const visual = formData.get('visual') as File | null;
    const userNote = (formData.get('userNote') as string) || '';

    if (!emplacementId) {
      return NextResponse.json({ error: 'emplacementId manquant' }, { status: 400 });
    }
    if (!visual) {
      return NextResponse.json({ error: 'Visuel manquant' }, { status: 400 });
    }

    // Charger la calibration
    const calibPath = path.join(process.cwd(), 'data', `${emplacementId}.json`);
    const calibRaw = await fs.readFile(calibPath, 'utf-8');
    const calibration = JSON.parse(calibRaw);

    // Charger la photo de référence
    const photoRel = calibration.photo_reference.filename;
    const photoPath = path.join(
      process.cwd(),
      'public',
      'emplacements',
      `${emplacementId}-jour.jpg`
    );
    const photoBuffer = await fs.readFile(photoPath);

    const W = calibration.photo_reference.width;
    const H = calibration.photo_reference.height;
    const corners = [
      calibration.couche_01_geometrie.coins.P1_haut_gauche,
      calibration.couche_01_geometrie.coins.P2_haut_droite,
      calibration.couche_01_geometrie.coins.P3_bas_droite,
      calibration.couche_01_geometrie.coins.P4_bas_gauche,
    ];

    // Convertir le visuel uploadé en buffer
    const visualBuffer = Buffer.from(await visual.arrayBuffer());

    // Étape 1 : composer le visuel pré-placé sur la photo
    const composedBuffer = await compositeVisual(
      photoBuffer,
      visualBuffer,
      corners,
      W,
      H
    );

    // Étape 2 : générer le masque
    const maskBuffer = await generateMask(W, H, corners);

    // Convertir en data URLs pour l'envoi à fal.ai
    const composedDataUrl = `data:image/jpeg;base64,${composedBuffer.toString('base64')}`;
    const maskDataUrl = `data:image/png;base64,${maskBuffer.toString('base64')}`;

    // Étape 3 : construire le prompt et appeler fal.ai
    const prompt = buildPrompt(calibration, userNote);

    const resultUrl = await generateInpainting({
      imageDataUrl: composedDataUrl,
      maskDataUrl: maskDataUrl,
      prompt,
    });

    return NextResponse.json({
      success: true,
      resultUrl,
      prompt,
      emplacement: calibration.metadata.nom,
    });
  } catch (err: any) {
    console.error('Erreur rendu:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur lors du rendu' },
      { status: 500 }
    );
  }
}
