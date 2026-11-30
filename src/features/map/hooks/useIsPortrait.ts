import { useEffect, useState } from 'react';

function checkPortrait(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(orientation: portrait)').matches;
  }
  return window.innerHeight > window.innerWidth;
}

export function useIsPortrait(): boolean {
  const [isPortrait, setIsPortrait] = useState<boolean>(checkPortrait);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(orientation: portrait)')
        : null;

    const handleChange = () => {
      setIsPortrait(checkPortrait());
    };

    handleChange();
    if (mql) {
      mql.addEventListener('change', handleChange);
    }
    window.addEventListener('resize', handleChange);

    return () => {
      if (mql) {
        mql.removeEventListener('change', handleChange);
      }
      window.removeEventListener('resize', handleChange);
    };
  }, []);

  return isPortrait;
}
