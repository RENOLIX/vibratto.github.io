import { useEffect } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · VIBRATTO Clothing` : 'VIBRATTO Clothing · Prêt-à-porter homme';
  }, [title]);
}
