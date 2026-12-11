'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';


export default function Revelar() {
  
  
  
  const rota = usePathname();

  useEffect(() => {
    const revelar = (el: Element) => el.classList.add('aos-animate', 'animation-loaded');
    const pendentes = () =>
      document.querySelectorAll<HTMLElement>('[data-aos]:not(.aos-animate)');

    const alvos = pendentes();
    if (!alvos.length) return;

    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduz || !('IntersectionObserver' in window)) {
      alvos.forEach(revelar);
      return;
    }

    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((en) => {
          if (!en.isIntersecting) return;
          const atraso = Number(en.target.getAttribute('data-aos-delay') ?? 0);
          window.setTimeout(() => revelar(en.target), atraso);
          obs.unobserve(en.target);
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -6% 0px' },
    );

    alvos.forEach((el) => obs.observe(el));

    
    const aoVoltar = () => {
      if (document.visibilityState !== 'visible') return;
      pendentes().forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          revelar(el);
          obs.unobserve(el);
        }
      });
    };

    document.addEventListener('visibilitychange', aoVoltar);
    
    
    window.addEventListener('pageshow', aoVoltar);
    
    aoVoltar();

    return () => {
      obs.disconnect();
      document.removeEventListener('visibilitychange', aoVoltar);
      window.removeEventListener('pageshow', aoVoltar);
    };
  }, [rota]);

  return null;
}
