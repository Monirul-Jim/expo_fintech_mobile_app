import { decode } from 'base64-arraybuffer';
import { File } from 'expo-file-system';

import { supabase } from '@/lib/supabase';

export type FaceCaptures = {
  center: string;
  left: string;
  right: string;
};

export type KycCaptures = {
  documentUri: string;
  faces: FaceCaptures;
};

async function uploadImage(userId: string, uri: string, filename: string) {
  const file = new File(uri);
  const base64 = await file.base64();
  const path = `${userId}/${filename}`;

  const { error } = await supabase.storage.from('kyc-documents').upload(path, decode(base64), {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (error) throw error;

  return path;
}

export async function submitKycVerification(userId: string, captures: KycCaptures) {
  const [documentPath, faceCenterPath, faceLeftPath, faceRightPath] = await Promise.all([
    uploadImage(userId, captures.documentUri, 'document.jpg'),
    uploadImage(userId, captures.faces.center, 'face-center.jpg'),
    uploadImage(userId, captures.faces.left, 'face-left.jpg'),
    uploadImage(userId, captures.faces.right, 'face-right.jpg'),
  ]);

  const { error } = await supabase.from('kyc_verifications').upsert(
    {
      user_id: userId,
      document_path: documentPath,
      face_center_path: faceCenterPath,
      face_left_path: faceLeftPath,
      face_right_path: faceRightPath,
      status: 'submitted',
      submitted_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
}

export type KycDocumentUrls = {
  documentUrl: string;
  faceCenterUrl: string;
  faceLeftUrl: string;
  faceRightUrl: string;
  status: string;
  submittedAt: string;
};

const SIGNED_URL_TTL_SECONDS = 300;

/** Fetches the caller's own KYC submission as short-lived signed URLs (RLS scopes rows/objects to their owner). */
export async function getMyKycDocuments(userId: string): Promise<KycDocumentUrls | null> {
  const { data, error } = await supabase
    .from('kyc_verifications')
    .select('document_path, face_center_path, face_left_path, face_right_path, status, submitted_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const paths = [data.document_path, data.face_center_path, data.face_left_path, data.face_right_path];
  const signedResults = await Promise.all(
    paths.map((path) => supabase.storage.from('kyc-documents').createSignedUrl(path, SIGNED_URL_TTL_SECONDS)),
  );

  const failed = signedResults.find((result) => result.error);
  if (failed?.error) throw failed.error;

  const [documentUrl, faceCenterUrl, faceLeftUrl, faceRightUrl] = signedResults.map(
    (result) => result.data!.signedUrl,
  );

  return {
    documentUrl,
    faceCenterUrl,
    faceLeftUrl,
    faceRightUrl,
    status: data.status,
    submittedAt: data.submitted_at,
  };
}
