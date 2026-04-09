import {
  buttonPrimaryClass,
  buttonSecondaryClass,
  eyebrowClass,
} from '../lib/ui';

function PilotDock({
  isOpen,
  onToggle,
  onClose,
  form,
  rows,
  projects,
  activeProjectId,
  periodLabelPlural,
  onFieldChange,
  onRowChange,
  onCreateProject,
  onLoadProject,
  onDeleteProject,
}) {
  return (
    <div className="fixed bottom-2 left-2 right-2 z-20 grid items-end gap-3 sm:bottom-5 sm:left-5 sm:right-auto">
      {!isOpen ? (
        <button
          type="button"
          className={`${buttonPrimaryClass} justify-self-start`}
          aria-expanded={isOpen}
          aria-controls="pilot-modal"
          onClick={onToggle}
        >
          Ouvrir le pilotage
        </button>
      ) : null}

      {isOpen ? (
        <section
          id="pilot-modal"
          className="max-h-[72vh] w-full overflow-auto rounded-[18px] border border-border bg-white/95 p-3 shadow-hover backdrop-blur-[18px] sm:w-[min(460px,calc(100vw-24px))] sm:max-h-[72vh] sm:rounded-3xl sm:p-[18px]"
          aria-label="Pilotage du suivi"
        >
          <div className="sticky top-0 z-[1] -mx-3 mb-3 flex flex-col items-start justify-between gap-3 bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_68%,rgba(255,255,255,0)_100%)] px-3 pb-2 pt-3 sm:-mx-[18px] sm:mb-[14px] sm:flex-row sm:px-[18px] sm:pt-[18px]">
            <div>
              <p className={eyebrowClass}>Configuration</p>
              <h2 className="text-[clamp(1.35rem,7vw,2rem)] font-bold leading-[1.08] tracking-[-0.02em] text-text">
                Pilote ton suivi
              </h2>
            </div>
            <button
              type="button"
              className={`${buttonSecondaryClass} min-h-10`}
              onClick={onClose}
            >
              Fermer
            </button>
          </div>

          <section className="mb-[18px] grid gap-3 rounded-[18px] border border-border bg-slate-50/80 p-[14px]">
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row">
              <div>
                <p className={eyebrowClass}>Multi-projet</p>
                <h3 className="text-[1.22rem] font-bold tracking-[-0.02em] text-text">
                  Sauvegardes locales
                </h3>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                <button
                  type="button"
                  className={`${buttonSecondaryClass} w-full sm:w-auto`}
                  onClick={onCreateProject}
                >
                  Nouveau
                </button>
              </div>
            </div>

            <label className="grid gap-2">
              <span className="text-[0.86rem] font-semibold text-slate-700">Projet actif</span>
              <select
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                value={activeProjectId || ''}
                onChange={(event) => onLoadProject(event.target.value)}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            {activeProjectId ? (
              <button
                type="button"
                className="border-0 bg-transparent p-0 text-left text-[0.8rem] font-semibold text-red-700"
                aria-label={`Supprimer ${form.title}`}
                onClick={() => onDeleteProject(activeProjectId)}
              >
                Supprimer le projet actif
              </button>
            ) : null}
          </section>

          <div
            className="my-[18px] inline-grid w-full grid-cols-1 gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/90 p-1.5 sm:w-auto sm:grid-cols-2"
            role="tablist"
            aria-label="Mode de suivi"
          >
            <button
              type="button"
              className={
                form.mode === 'jours'
                  ? 'min-h-11 rounded-xl bg-brand-gradient px-3 py-2 text-[0.92rem] font-semibold text-white shadow-button transition-all duration-200 ease-out'
                  : 'min-h-11 rounded-xl bg-transparent px-3 py-2 text-[0.92rem] font-semibold text-muted transition-all duration-200 ease-out'
              }
              onClick={() => onFieldChange('mode', 'jours')}
            >
              Par jours
            </button>
            <button
              type="button"
              className={
                form.mode === 'sprints'
                  ? 'min-h-11 rounded-xl bg-brand-gradient px-3 py-2 text-[0.92rem] font-semibold text-white shadow-button transition-all duration-200 ease-out'
                  : 'min-h-11 rounded-xl bg-transparent px-3 py-2 text-[0.92rem] font-semibold text-muted transition-all duration-200 ease-out'
              }
              onClick={() => onFieldChange('mode', 'sprints')}
            >
              Par sprints
            </button>
          </div>

          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <label className="grid gap-2 text-[0.86rem] font-semibold text-slate-700">
              Nom du suivi
              <input
                className="min-h-[46px] w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                value={form.title}
                onChange={(event) => onFieldChange('title', event.target.value)}
              />
            </label>

            <label className="grid gap-2 text-[0.86rem] font-semibold text-slate-700">
              Unite
              <input
                className="min-h-[46px] w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                value={form.metricLabel}
                onChange={(event) => onFieldChange('metricLabel', event.target.value)}
              />
            </label>

            <label className="grid gap-2 text-[0.86rem] font-semibold text-slate-700">
              Scope initial
              <input
                className="min-h-[46px] w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                type="number"
                min="0"
                value={form.totalScope}
                onChange={(event) => onFieldChange('totalScope', event.target.value)}
              />
            </label>

            <label className="grid gap-2 text-[0.86rem] font-semibold text-slate-700">
              Nombre de {periodLabelPlural}
              <input
                className="min-h-[46px] w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                type="number"
                min="1"
                max="20"
                value={form.periodsCount}
                onChange={(event) => onFieldChange('periodsCount', event.target.value)}
              />
            </label>
          </div>

          <div className="mb-[10px] mt-[22px] hidden gap-[10px] px-1 text-[0.86rem] font-semibold text-muted sm:grid sm:grid-cols-[84px_repeat(2,minmax(0,1fr))]">
            <span>{form.mode === 'sprints' ? 'Sprint' : 'Jour'}</span>
            <span>Scope ajoute</span>
            <span>Done cumule</span>
          </div>

          <div className="grid gap-[10px]">
            {rows.map((row, index) => (
              <div
                key={`${row.label}-${index}`}
                className="grid items-end gap-[10px] rounded-[18px] border border-slate-200/90 bg-slate-50/90 p-3 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-soft sm:grid-cols-[84px_repeat(2,minmax(0,1fr))]"
              >
                <div className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] bg-brand-gradient px-[14px] text-[0.95rem] font-bold text-white shadow-button sm:px-0">
                  {row.label}
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[0.8rem] font-semibold text-slate-700">Scope +</span>
                  <input
                    className="min-h-[46px] w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                    type="number"
                    min="0"
                    value={row.added}
                    aria-label={`Scope ajoute ${row.label}`}
                    onChange={(event) => onRowChange(index, 'added', event.target.value)}
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[0.8rem] font-semibold text-slate-700">Done</span>
                  <input
                    className="min-h-[46px] w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[0.98rem] font-medium text-text transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                    type="number"
                    min="0"
                    value={row.done}
                    aria-label={`Done cumule ${row.label}`}
                    onChange={(event) => onRowChange(index, 'done', event.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default PilotDock;
