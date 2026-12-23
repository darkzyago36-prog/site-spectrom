import { useState } from 'react';
import { ArrowDown, ExternalLink, Sparkles } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';

interface HeroSectionProps {
  onExplore: () => void;
  availableCount: number;
}

export function HeroSection({ onExplore, availableCount }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="topo"
      className="relative overflow-hidden border-b border-[#514255]/30 bg-[#0e0e11]"
    >
      <div className="relative mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ecb2ff]">
              Loja oficial · Servidor Minecraft
            </p>

            <h1
              className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-[#e4e1e6] sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Adquira seus benefícios e domine o servidor
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#d4c0d7] sm:text-lg">
              VIPs exclusivos, dinheiro in-game e itens planejados para evoluir sua
              jornada no Spectrom SMP com pagamento rápido via Pix.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#bd00ff] px-6 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#a600e0] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0e11]"
              >
                <span>Ver benefícios</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={STORE_CONFIG.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-[#514255]/70 bg-[#1f1f22]/70 px-5 text-sm font-semibold text-[#e4e1e6] transition-colors duration-150 hover:border-[#00dbe9]/70 hover:text-[#00dbe9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
              >
                <span>Entrar no Discord</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#514255]/35 pt-5 text-xs font-medium text-[#d4c0d7]/85">
              <span className="tabular-nums">{availableCount} itens disponíveis agora</span>
              <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
              <span>Pagamento via Pix</span>
              <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
              <span>Conferência pela equipe</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl border border-[#514255]/45 bg-[#1b1b1e] shadow-2xl shadow-black/50 sm:min-h-[320px]">
              {!imgError ? (
                <img
                  src={STORE_CONFIG.bannerImagem}
                  alt="Banner oficial do servidor Spectrom SMP"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2a1038] via-[#1b1b1e] to-[#0e0e11] p-8 text-center">
                  <Sparkles className="h-10 w-10 text-[#ecb2ff]" aria-hidden="true" />
                  <p className="mt-3 font-display text-2xl font-bold text-[#e4e1e6]">
                    {STORE_CONFIG.nome}
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0e11]/70 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
