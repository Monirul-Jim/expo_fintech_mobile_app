import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function KycDocumentCapture({ onCaptured }: { onCaptured: (uri: string) => void }) {
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [isReady, setIsReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <View style={styles.permissionState}>
        <Ionicons name="card-outline" size={40} color={theme.textSecondary} />
        <ThemedText type="default" themeColor="textSecondary" style={styles.centerText}>
          Camera access is needed to scan your ID document.
        </ThemedText>
        <Button label="Grant camera access" onPress={requestPermission} />
      </View>
    );
  }

  const capture = async () => {
    setIsCapturing(true);
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.6 });
    setIsCapturing(false);
    if (photo?.uri) setPreview(photo.uri);
  };

  if (preview) {
    return (
      <View style={styles.flexColumn}>
        <ThemedText type="smallBold" style={{ textAlign: 'center' }}>
          Is this readable and glare-free?
        </ThemedText>
        <Image source={{ uri: preview }} style={styles.previewImage} contentFit="cover" />
        <View style={styles.actionRow}>
          <View style={styles.flexOne}>
            <Button label="Retake" variant="secondary" onPress={() => setPreview(null)} />
          </View>
          <View style={styles.flexOne}>
            <Button label="Use photo" onPress={() => onCaptured(preview)} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.flexColumn}>
      <View style={styles.cameraWrap}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          onCameraReady={() => setIsReady(true)}
        />
        <View style={styles.frameOverlay} pointerEvents="none" />
      </View>
      <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>
        Fit your ID card (NID / passport / driver&apos;s license) inside the frame
      </ThemedText>
      <Button label="Capture" onPress={capture} loading={isCapturing} disabled={!isReady} />
    </View>
  );
}

const styles = StyleSheet.create({
  permissionState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  centerText: {
    textAlign: 'center',
  },
  flexColumn: {
    flex: 1,
    gap: Spacing.three,
  },
  flexOne: {
    flex: 1,
  },
  cameraWrap: {
    flex: 1,
    borderRadius: Radius.large,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  frameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    margin: Spacing.four,
    borderRadius: Radius.medium,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  previewImage: {
    flex: 1,
    borderRadius: Radius.large,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
});
