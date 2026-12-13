import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'AVISO LEGAL // CHECKY',
  description: 'Origen de las cámaras y descargo de responsabilidad de Checky',
};

export default function LegalPage() {
  return (
    <div className="min-h-dvh bg-[#0B0F14] px-4 py-10 font-sans text-corp-text antialiased">
      <main className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wide text-corp-muted">
          <span className="flex h-7 w-7 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 text-corp-accent">
            <i className="fa-solid fa-scale-balanced text-[11px]"></i>
          </span>
          CHECKY // INFORMACIÓN LEGAL
        </div>

        <div className="rounded-lg border border-corp-border bg-corp-surface/70 p-5 sm:p-7">
          <h1 className="text-xl font-semibold text-corp-heading sm:text-2xl">Aviso legal</h1>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-corp-accent">
            Descargo de responsabilidad
          </p>

          <div className="mt-5 space-y-4 text-[13px] leading-relaxed text-corp-secondary">
            <p>
              Las transmisiones de las cámaras que aparecen en Checky son contenidos públicos
              disponibles en internet. Checky no opera, no aloja ni graba esas transmisiones:
              únicamente las recopila y las presenta de una forma más cómoda y ordenada.
            </p>
            <p>
              Los derechos sobre las imágenes y las transmisiones pertenecen a sus respectivos
              titulares. Este sitio no se atribuye la propiedad de dichos contenidos ni los utiliza
              para vigilancia, seguimiento o identificación de personas.
            </p>
            <p>
              La disponibilidad, la calidad y la continuidad de las cámaras dependen de sus fuentes
              originales. La información se muestra tal cual, sin garantías de ningún tipo.
            </p>
            <p>
              El uso de este sitio y de la información mostrada es responsabilidad exclusiva del
              usuario.
            </p>
            <p>
              Si eres titular de una cámara o de una transmisión y quieres que se retire de este
              sitio, puedes solicitarlo en el{' '}
              <a
                href="https://github.com/d4vidcode/checky/issues"
                target="_blank"
                rel="noreferrer"
                className="text-corp-accent hover:underline"
              >
                repositorio del proyecto
              </a>{' '}
              y se atenderá lo antes posible.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-corp-border pt-4 font-mono text-[10px]">
            <Link
              href="/"
              className="text-corp-secondary transition-colors hover:text-corp-heading"
            >
              ← Volver al monitoreo
            </Link>
            <span className="text-corp-muted">CHECKY v4.89</span>
          </div>
        </div>
      </main>
    </div>
  );
}
