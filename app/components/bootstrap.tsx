'use client';

import { useEffect } from 'react';

export default function Bootstrap() {
  useEffect(() => {
    const loadScript = async () => {
      // @ts-ignore
      await import('bootstrap/dist/js/bootstrap.bundle.min.js');
    };

    loadScript();
  }, []);
  return null;
}
