export const defaultRows = [
  { label: 'J1', added: 0, done: 4 },
  { label: 'J2', added: 2, done: 7 },
  { label: 'J3', added: 0, done: 11 },
  { label: 'J4', added: 1, done: 14 },
  { label: 'J5', added: 0, done: 18 },
  { label: 'J6', added: 0, done: 23 },
  { label: 'J7', added: 0, done: 27 },
  { label: 'J8', added: 0, done: 32 },
  { label: 'J9', added: 0, done: 36 },
  { label: 'J10', added: 0, done: 40 },
];

export const initialState = {
  title: 'Sprint mobile app',
  metricLabel: 'story points',
  totalScope: 40,
  mode: 'jours',
  periodsCount: 10,
  rows: defaultRows,
};

export const STORAGE_KEY = 'burn-up-down-projects';

export function clampNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function clampPeriods(value) {
  return Math.min(Math.max(Math.round(clampNumber(value)), 1), 20);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(
    value,
  );
}

export function getRowsForLength(rows, periodsCount, mode) {
  return Array.from({ length: periodsCount }, (_, index) => {
    const existing = rows[index];
    return (
      existing || {
        label: mode === 'sprints' ? `S${index + 1}` : `J${index + 1}`,
        added: 0,
        done: 0,
      }
    );
  });
}

export function buildChartData(totalScope, rows) {
  let scope = clampNumber(totalScope);
  let done = 0;

  const data = rows.map((row, index) => {
    scope += clampNumber(row.added);
    done = Math.max(done, clampNumber(row.done));

    return {
      label: row.label || `P${index + 1}`,
      added: clampNumber(row.added),
      scope,
      done,
      remaining: Math.max(scope - done, 0),
    };
  });

  const lastScope = data.at(-1)?.scope || scope;
  const lastDone = data.at(-1)?.done || 0;
  const lastRemaining = data.at(-1)?.remaining || lastScope;
  const completion = lastScope > 0 ? Math.min((lastDone / lastScope) * 100, 100) : 0;
  const addedTotal = data.reduce((sum, row) => sum + row.added, 0);

  return {
    data,
    baseScope: clampNumber(totalScope),
    lastScope,
    lastDone,
    lastRemaining,
    addedTotal,
    completion,
    maxValue: Math.max(lastScope, ...data.map((point) => point.done), 1),
  };
}

export function getStatusTone(completion) {
  if (completion >= 95) {
    return {
      label: 'Sprint termine',
      copy: 'Le scope est absorbe et le rendu est pret a etre partage.',
    };
  }

  if (completion >= 70) {
    return {
      label: 'Trajectoire solide',
      copy: 'La progression reste lisible, avec peu de risque sur la fin de sprint.',
    };
  }

  if (completion >= 40) {
    return {
      label: 'Sprint en cours',
      copy: 'Le rythme est lance, avec encore de la place pour arbitrer le scope.',
    };
  }

  return {
    label: 'Demarrage',
    copy: 'La visualisation pose la base de suivi et aide a cadrer la suite.',
  };
}

export function makeProjectId() {
  return `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function sanitizeProject(project) {
  return {
    id: project.id || makeProjectId(),
    name: project.name || project.title || 'Projet sans nom',
    updatedAt: project.updatedAt || new Date().toISOString(),
    data: {
      ...initialState,
      ...project.data,
      rows: getRowsForLength(
        project.data?.rows || initialState.rows,
        project.data?.periodsCount || initialState.periodsCount,
        project.data?.mode || initialState.mode,
      ),
    },
  };
}

export function readStoredProjects() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(sanitizeProject);
  } catch {
    return [];
  }
}

export function writeStoredProjects(projects) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}
