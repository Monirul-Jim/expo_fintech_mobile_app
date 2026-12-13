import { decode } from 'base64-arraybuffer';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';

import { translateActive } from '@/i18n';
import { supabase } from '@/lib/supabase';

async function launchPicker(source: 'camera' | 'library') {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    throw new Error(
      source === 'camera'
        ? translateActive('avatar.cameraPermission')
        : translateActive('avatar.libraryPermission'),
    );
  }

  const options: ImagePicker.ImagePickerOptions = {
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  };

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}

export function pickAvatarFromCamera() {
  return launchPicker('camera');
}

export function pickAvatarFromLibrary() {
  return launchPicker('library');
}

export async function uploadAvatar(userId: string, uri: string) {
  const file = new File(uri);
  const base64 = await file.base64();
  const path = `${userId}/avatar.jpg`;

  const { error: uploadError } = await supabase.storage.from('avatars').upload(path, decode(base64), {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (uploadError) throw uploadError;

  // Cache-bust so the new image shows immediately instead of a stale CDN copy at the same path.
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  const avatarUrl = `${data.publicUrl}?updated=${Date.now()}`;

  const { error: updateError } = await supabase.auth.updateUser({ data: { avatar_url: avatarUrl } });
  if (updateError) throw updateError;

  return avatarUrl;
}
