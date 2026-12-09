import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export function useDeepLinkPayment() {
  const router = useRouter();

  useEffect(() => {
    const handleUrl = ({ url }: { url: string }) => {
      const parsed = Linking.parse(url);
      if (parsed.path === 'pay' && parsed.queryParams?.to) {
        const recipientId = parsed.queryParams.to as string;
        const amount = parsed.queryParams.amount as string | undefined;
        router.push({
          pathname: '/send-money',
          params: { prefillRecipientId: recipientId, prefillAmount: amount ?? '' },
        });
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) handleUrl({ url });
    });

    const sub = Linking.addEventListener('url', handleUrl);
    return () => sub.remove();
  }, [router]);
}
