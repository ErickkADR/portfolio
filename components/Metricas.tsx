"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useConteudo } from "@/lib/idioma";
import RevealText from "./RevealText";

/* ============================================================
   RESULTADOS — refeito em 08/12/2026 a partir das referências que o
   Erick juntou na nota "Ideias: Portfólio" do Arise (7 portfólios):

   - huyml.co: número GIGANTE, de borda a borda, e a lista de prêmios
     como índice editorial ("Site of the Day (13)"), sem caixa nenhuma;
   - viki-studio.com: retícula de pontos (halftone) e filetes técnicos;
   - rahul.design: o texto entra do borrado para o nítido.

   Antes era uma grade de 13 cartões iguais, e 13 cartões iguais leem
   como planilha. Agora são dois tempos:

   1. O DESTAQUE (574 materiais) é o número da página: ocupa a largura
      do shell, pintado em retícula, e fica sólido no hover.
   2. Os outros doze são um ÍNDICE. No desktop, um número grande fica
      preso à esquerda e conta do valor anterior para o novo conforme a
      linha ativa muda (pelo scroll ou pelo mouse). No celular não há
      coluna presa: cada linha mostra o próprio número, contando ao
      entrar na tela, como era antes.

   Regra do Erick que continua valendo: nada de card colorido, fundo
   tintado ou pílula. Cada resultado é número + texto + filete.
   ============================================================ */

/* "20.889" -> 20889, e de volta com o ponto de milhar se o original
   tinha ponto. Sufixo ("+") fica fora da conta. */
function partes(raw: string) {
  const m = raw.match(/^([\d.]+)(.*)$/);
  if (!m) return null;
  const [, digits, suffix] = m;
  return {
    n: parseInt(digits.replace(/\./g, ""), 10),
    milhar: digits.includes("."),
    suffix,
  };
}
const formata = (n: number, milhar: boolean) =>
  milhar ? Math.round(n).toLocaleString("pt-BR") : String(Math.round(n));

const dois = (i: number) => String(i).padStart(2, "0");

export default function Metricas() {
  const { metricas } = useConteudo();
  const ref = useRef<HTMLElement>(null);
  const grandeRef = useRef<HTMLSpanElement>(null);
  const valorAnterior = useRef(0);

  const destaque = metricas.items.find((i) => i.destaque);
  const lista = metricas.items.filter((i) => !i.destaque);
  const total = metricas.items.length;
  /* O índice do destaque é 01; a lista começa em 02. */
  const offset = destaque ? 2 : 1;

  const [ativo, setAtivo] = useState(0);
  const itemAtivo = lista[ativo];

  /* ---------- contadores do celular + entrada do destaque ---------- */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* Contadores que contam ao entrar na tela: o do destaque e os
           números de cada linha (estes só aparecem abaixo de lg). */
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const p = partes(el.dataset.count ?? "");
          if (!p) return;
          const obj = { v: 0 };
          gsap.to(obj, {
            v: p.n,
            duration: 1.8,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onUpdate: () => {
              el.textContent = formata(obj.v, p.milhar) + p.suffix;
            },
          });
        });

        /* Do borrado ao nítido (rahul.design), junto com a contagem. */
        gsap.from(".metrica-destaque-num", {
          filter: "blur(28px)",
          opacity: 0,
          scale: 0.96,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: {
            trigger: ".metrica-destaque-num",
            start: "top 85%",
            once: true,
          },
        });

        /* Filetes do índice se desenham da esquerda para a direita. */
        gsap.utils.toArray<HTMLElement>(".metrica-filete").forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          });
        });
      });

      /* Linha ativa pelo scroll, só no desktop (onde existe a coluna
         presa). A faixa de ativação é o meio da tela: a linha que cruza
         a altura de 50% é a da vez. */
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray<HTMLElement>(".metrica-linha").forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => self.isActive && setAtivo(i),
          });
        });
      });

      return () => mm.revert();
    },
    { scope: ref }
  );

  /* ---------- o número preso conta do anterior para o novo ---------- */
  useEffect(() => {
    const el = grandeRef.current;
    const p = itemAtivo?.value ? partes(itemAtivo.value) : null;
    if (!el || !p) return;

    const reduzido = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduzido) {
      el.textContent = formata(p.n, p.milhar) + p.suffix;
      valorAnterior.current = p.n;
      return;
    }

    const obj = { v: valorAnterior.current };
    const conta = gsap.to(obj, {
      v: p.n,
      duration: 0.9,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = formata(obj.v, p.milhar) + p.suffix;
      },
    });
    /* Um pulso de desfoque na troca: o número "assenta" em vez de só
       girar os algarismos. */
    const pulso = gsap.fromTo(
      el,
      { filter: "blur(10px)", yPercent: 6 },
      { filter: "blur(0px)", yPercent: 0, duration: 0.7, ease: "expo.out" }
    );
    valorAnterior.current = p.n;
    return () => {
      conta.kill();
      pulso.kill();
    };
  }, [itemAtivo]);

  return (
    <section
      ref={ref}
      id="metricas"
      className="border-t border-bone/10 py-32 sm:py-44"
    >
      <div className="shell">
        <div className="section-head">
          <span className="mono-label">{metricas.label}</span>

          <RevealText
            as="h2"
            className="display mt-4 text-[clamp(2.4rem,6vw,4.5rem)]"
          >
            {metricas.title}
          </RevealText>

          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-bone-dim">
            {metricas.intro}
          </p>
        </div>

        {/* ---------- 1. o destaque ---------- */}
        {destaque && (
          <div className="group mt-24">
            <div className="flex items-baseline justify-between gap-6">
              <span className="mono-label shrink-0 whitespace-nowrap">
                {dois(1)} / {dois(total)}
              </span>
              <span className="mono-label text-right">{destaque.source}</span>
            </div>
            <div
              aria-hidden="true"
              className="metrica-filete mt-4 h-px w-full bg-bone/20"
            />

            {/* O tamanho acompanha a largura (vw) até o teto: com 3
                algarismos ele preenche o shell sem estourar. */}
            <span
              data-count={destaque.value}
              className="metrica-destaque-num metrica-reticula display mt-6 block text-[clamp(7.5rem,44vw,40rem)] leading-[0.8] tracking-[-0.05em]"
            >
              {destaque.value}
            </span>

            <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-10">
              <p className="display text-[clamp(1.35rem,2.4vw,2.1rem)] leading-[1.12] lg:col-span-7">
                {destaque.label}
              </p>
              <p className="leading-relaxed text-bone-dim lg:col-span-4 lg:col-start-9">
                {destaque.outcome}
              </p>
            </div>
          </div>
        )}

        {/* ---------- 2. o índice ---------- */}
        <div className="mt-28 lg:grid lg:grid-cols-12 lg:gap-10">
          {/* Coluna presa (só desktop). É repetição visual do número da
              linha ativa, então fica fora da árvore de acessibilidade: o
              número de verdade está em cada linha. */}
          <div aria-hidden="true" className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[16vh] flex h-[68vh] flex-col justify-between">
              <div>
                <span className="mono-label">
                  {dois(ativo + offset)} / {dois(total)}
                </span>
                <div className="mt-4 h-px w-full bg-bone/20" />
              </div>

              <span
                ref={grandeRef}
                className="display block text-[clamp(5rem,10.5vw,10.5rem)] leading-[0.82] tracking-[-0.05em] text-plasma"
              >
                {itemAtivo?.value}
              </span>

              <span className="mono-label">{itemAtivo?.source}</span>
            </div>
          </div>

          <ol className="lg:col-span-7">
            {lista.map((item, i) => (
              <li
                key={item.label}
                onMouseEnter={() => setAtivo(i)}
                className={`metrica-linha relative py-10 transition-opacity duration-500 lg:py-14 ${
                  i === ativo ? "lg:opacity-100" : "lg:opacity-30"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="metrica-filete absolute inset-x-0 top-0 h-px bg-bone/15"
                />

                <div className="flex items-baseline gap-5">
                  <span className="mono-label shrink-0 tabular-nums">
                    {dois(i + offset)}
                  </span>

                  <div className="min-w-0">
                    {/* No celular o número vive aqui; no desktop ele está
                        na coluna presa e aqui só fica para leitor de tela. */}
                    {item.value && (
                      <span
                        data-count={item.value}
                        className="display mb-3 block text-[clamp(3rem,13vw,4.5rem)] leading-none text-plasma lg:sr-only"
                      >
                        {item.value}
                      </span>
                    )}

                    <p className="display text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.15]">
                      {item.label}
                    </p>

                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-bone-dim sm:text-base">
                      {item.outcome}
                    </p>

                    <span className="mono-label mt-6 block lg:hidden">
                      {item.source}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
