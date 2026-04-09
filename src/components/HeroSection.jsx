import {
  buttonPrimaryClass,
  buttonSecondaryClass,
  eyebrowClass,
} from '../lib/ui';

function HeroSection({
  periodLabel,
  status,
  mode,
  completion,
  onReset,
}) {
  return (
    <section className="relative z-[1] mb-7 grid items-center gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
      <div className="min-w-0 max-w-[620px]">
        <p className={eyebrowClass}>Mini burnup / burndown generator</p>
        <h1 className="mb-[18px] max-w-none text-[clamp(2.2rem,11vw,5.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-text sm:max-w-[11ch] sm:text-[clamp(2.8rem,5.2vw,5.4rem)]">
          Burn-up / down
        </h1>
        <p className="text-base font-normal leading-[1.7] text-muted">
          Suis le scope ajoute, la progression cumulee et le reste a faire par
          {` ${periodLabel}`}. Le rendu est pense pour un squad master qui veut
          partager vite, sans bricoler un slide.
        </p>

        <div className="mt-7 flex w-full flex-wrap gap-3 max-[560px]:flex-col">
          <button type="button" className={`${buttonSecondaryClass} max-[560px]:w-full`} onClick={onReset}>
            Charger un exemple
          </button>
        </div>
      </div>

      <aside className="perspective-[2000px]">
        <div className="relative min-h-[300px] sm:min-h-[380px] max-[560px]:pb-[92px]">
          <section className="relative rounded-[22px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(244,247,255,0.96)_100%)] p-5 shadow-soft sm:rounded-[28px] sm:p-7 sm:[transform:rotateX(5deg)_rotateY(-12deg)]">
            <div className="pointer-events-none absolute inset-[-1px] -z-10 rounded-[inherit] bg-brand-gradient opacity-[0.08]" />
            <p className={eyebrowClass}>Statut du sprint</p>
            <h2 className="text-[clamp(1.35rem,7vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.02em] text-text">
              {status.label}
            </h2>
            <p className="mt-3 text-base leading-[1.7] text-muted">{status.copy}</p>
          </section>

          <section className="relative mt-3 grid min-w-0 gap-2 rounded-[20px] border border-border bg-white/90 p-5 shadow-soft max-[560px]:right-auto max-[560px]:bottom-auto sm:absolute sm:bottom-3 sm:right-2.5 sm:min-w-[220px] sm:rotate-2">
            <span className="text-sm text-muted">Mode actif</span>
            <strong className="text-[1.1rem] font-bold text-text">
              {mode === 'sprints' ? 'Par sprints' : 'Par jours'}
            </strong>
            <small className="text-sm text-muted">{Math.round(completion)}% complete</small>
          </section>
        </div>
      </aside>
    </section>
  );
}

export default HeroSection;
