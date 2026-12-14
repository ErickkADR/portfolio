"use client";

import { useEffect, useState } from "react";
import { asset } from "@/lib/asset";
import { useConteudo } from "@/lib/idioma";
import type { CareerEntry } from "@/lib/content";
import FadeIn from "./FadeIn";

/* Prova de uma etapa da carreira, acima do Material (14/12/2026):
   - `conversas`: número grande + prints de conversa da Jet IA. Os prints são
     conversas inteiras (até 715x2930), então o card mostra o topo e o clique
     abre o print numa camada que ROLA na vertical. O MediaViewer encolheria
     o print alto até não dar para ler.
   - `audios`: feedback de cliente, player nativo + uma frase.
   Nenhum nome ou telefone de cliente aqui (regra do Erick). */

type Props = {
  conversas?: CareerEntry["conversas"];
  audios?: CareerEntry["audios"];
};

export default function CareerExtras({ conversas, audios }: Props) {
  const { ui } = useConteudo();
  const [aberto, setAberto] = useState<number | null>(null);

  useEffect(() => {
    if (aberto === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(null);
    };
    window.addEventListener("keydown", onKey);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = antes;
    };
  }, [aberto]);

  if (!conversas && !audios) return null;

  const print = conversas && aberto !== null ? conversas.items[aberto] : null;

  return (
    <>
      {conversas && (
        <section className="border-t border-bone/10 py-24 sm:py-32">
          <div className="shell shell-narrow">
            <div className="section-head">
              <h2 className="mono-label text-plasma">{conversas.label}</h2>
              <p className="display mt-6 text-[clamp(2rem,5vw,3.4rem)]">
                {conversas.title}
              </p>
              <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-bone-dim">
                {conversas.intro}
              </p>
            </div>

            <FadeIn className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:gap-8 sm:text-left">
              <span className="display shrink-0 text-[clamp(5rem,16vw,9rem)] leading-[0.85]">
                {conversas.stat}
              </span>
              <span className="text-xl leading-snug sm:pb-3 sm:text-2xl">
                {conversas.statText}
              </span>
            </FadeIn>

            <FadeIn
              className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3"
              selector="figure"
              stagger={0.06}
            >
              {conversas.items.map((item, i) => (
                <figure key={item.src}>
                  <button
                    type="button"
                    onClick={() => setAberto(i)}
                    aria-label={item.caption}
                    className="group block aspect-[3/4] w-full overflow-hidden rounded-xl border border-bone/12 bg-ink-2"
                  >
                    <img
                      src={asset(item.src)}
                      alt={item.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </button>
                  <figcaption className="mt-3 text-sm leading-relaxed text-bone-dim">
                    {item.caption}
                  </figcaption>
                </figure>
              ))}
            </FadeIn>
          </div>
        </section>
      )}

      {audios && (
        <section className="border-t border-bone/10 py-24 sm:py-32">
          <div className="shell shell-narrow">
            <div className="section-head">
              <h2 className="mono-label text-plasma">{audios.label}</h2>
              <p className="display mt-6 text-[clamp(2rem,5vw,3.4rem)]">
                {audios.title}
              </p>
              <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-bone-dim">
                {audios.intro}
              </p>
            </div>

            <FadeIn
              className="mx-auto mt-14 max-w-2xl"
              selector="li"
              stagger={0.08}
            >
              <ol>
                {audios.items.map((item, i) => (
                  <li
                    key={item.src}
                    className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 border-t border-bone/10 py-8 last:border-b"
                  >
                    <span className="mono-label pt-1">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-lg leading-relaxed">{item.caption}</p>
                    <audio
                      controls
                      preload="none"
                      src={asset(item.src)}
                      className="col-start-2 w-full"
                    />
                  </li>
                ))}
              </ol>
            </FadeIn>
          </div>
        </section>
      )}

      {print && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={print.caption}
          data-lenis-prevent
          onClick={() => setAberto(null)}
          className="fixed inset-0 z-[120] overflow-y-auto overscroll-contain bg-ink/95 backdrop-blur-sm"
        >
          <div className="sticky top-0 flex justify-end px-6 py-5">
            <button
              type="button"
              onClick={() => setAberto(null)}
              className="mono-label rounded-full border border-bone/20 bg-ink px-4 py-2 transition-colors hover:border-plasma hover:text-plasma"
            >
              {ui.fechar}
            </button>
          </div>
          <figure
            className="mx-auto w-full max-w-[715px] px-4 pb-16"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={asset(print.src)}
              alt={print.caption}
              className="w-full rounded-lg"
            />
            <figcaption className="mt-4 text-center text-bone-dim">
              {print.caption}
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
