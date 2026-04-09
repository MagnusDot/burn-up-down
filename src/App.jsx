import React from 'react';
import HeroSection from './components/HeroSection';
import PilotDock from './components/PilotDock';
import PreviewPanel from './components/PreviewPanel';
import {
  buildChartData,
  clampNumber,
  clampPeriods,
  getRowsForLength,
  getStatusTone,
  initialState,
  makeProjectId,
  readStoredProjects,
  sanitizeProject,
  writeStoredProjects,
} from './lib/burnup';

function App() {
  const [form, setForm] = React.useState(initialState);
  const [isPilotOpen, setIsPilotOpen] = React.useState(true);
  const [projects, setProjects] = React.useState([]);
  const [activeProjectId, setActiveProjectId] = React.useState(null);
  const [isProjectsReady, setIsProjectsReady] = React.useState(false);

  React.useEffect(() => {
    const storedProjects = readStoredProjects();
    if (storedProjects[0]) {
      setProjects(storedProjects);
      setActiveProjectId(storedProjects[0].id);
      setForm(storedProjects[0].data);
      setIsProjectsReady(true);
      return;
    }

    const defaultProject = sanitizeProject({
      id: makeProjectId(),
      name: initialState.title,
      updatedAt: new Date().toISOString(),
      data: initialState,
    });

    setProjects([defaultProject]);
    setActiveProjectId(defaultProject.id);
    setForm(defaultProject.data);
    writeStoredProjects([defaultProject]);
    setIsProjectsReady(true);
  }, []);

  const rows = React.useMemo(
    () => getRowsForLength(form.rows, form.periodsCount, form.mode),
    [form.rows, form.periodsCount, form.mode],
  );

  const chartMetrics = React.useMemo(
    () => buildChartData(form.totalScope, rows),
    [form.totalScope, rows],
  );

  const status = getStatusTone(chartMetrics.completion);

  React.useEffect(() => {
    if (!isProjectsReady || !activeProjectId) {
      return;
    }

    setProjects((current) => {
      const project = sanitizeProject({
        id: activeProjectId,
        name: form.title,
        updatedAt: new Date().toISOString(),
        data: form,
      });

      const withoutCurrent = current.filter((item) => item.id !== activeProjectId);
      const nextProjects = [project, ...withoutCurrent];
      writeStoredProjects(nextProjects);
      return nextProjects;
    });
  }, [activeProjectId, form, isProjectsReady]);

  const updateField = (field, value) => {
    setForm((current) => {
      if (field === 'mode') {
        const nextRows = getRowsForLength(
          current.rows,
          current.periodsCount,
          value,
        ).map((row, index) => ({
          ...row,
          label: value === 'sprints' ? `S${index + 1}` : `J${index + 1}`,
        }));

        return {
          ...current,
          mode: value,
          rows: nextRows,
        };
      }

      return {
        ...current,
        [field]:
          field === 'periodsCount'
            ? clampPeriods(value)
            : field === 'totalScope'
              ? clampNumber(value)
              : value,
      };
    });
  };

  const updateRow = (index, field, value) => {
    setForm((current) => {
      const nextRows = getRowsForLength(
        current.rows,
        current.periodsCount,
        current.mode,
      );

      nextRows[index] = {
        ...nextRows[index],
        [field]: clampNumber(value),
      };

      return {
        ...current,
        rows: nextRows,
      };
    });
  };

  const resetExample = () => setForm(initialState);
  const periodLabel = form.mode === 'sprints' ? 'sprint' : 'jour';
  const periodLabelPlural = form.mode === 'sprints' ? 'sprints' : 'jours';

  const createProject = () => {
    const nextProject = sanitizeProject({
      id: makeProjectId(),
      name: `Projet ${projects.length + 1}`,
      updatedAt: new Date().toISOString(),
      data: {
        ...initialState,
        title: `Projet ${projects.length + 1}`,
      },
    });

    setProjects((current) => {
      const nextProjects = [nextProject, ...current];
      writeStoredProjects(nextProjects);
      return nextProjects;
    });

    setActiveProjectId(nextProject.id);
    setForm(nextProject.data);
    setIsPilotOpen(true);
  };

  const loadProject = (projectId) => {
    const project = projects.find((item) => item.id === projectId);
    if (!project) {
      return;
    }

    setActiveProjectId(project.id);
    setForm(project.data);
    setIsPilotOpen(true);
  };

  const deleteProject = (projectId) => {
    setProjects((current) => {
      const nextProjects = current.filter((item) => item.id !== projectId);
      writeStoredProjects(nextProjects);

      if (projectId === activeProjectId) {
        if (nextProjects[0]) {
          setActiveProjectId(nextProjects[0].id);
          setForm(nextProjects[0].data);
        } else {
          setActiveProjectId(null);
          setForm(initialState);
        }
      }

      return nextProjects;
    });
  };

  return (
    <main className="relative mx-auto w-full max-w-[1280px] overflow-x-clip px-4 py-[14px] sm:px-5 sm:py-5 lg:px-4 lg:py-8 xl:pb-12">
      <HeroSection
        periodLabel={periodLabel}
        status={status}
        mode={form.mode}
        completion={chartMetrics.completion}
        onReset={resetExample}
      />

      <PreviewPanel
        title={form.title}
        metricLabel={form.metricLabel}
        chartMetrics={chartMetrics}
        periodLabel={periodLabel}
      />

      <PilotDock
        isOpen={isPilotOpen}
        onToggle={() => setIsPilotOpen((current) => !current)}
        onClose={() => setIsPilotOpen(false)}
        form={form}
        rows={rows}
        projects={projects}
        activeProjectId={activeProjectId}
        periodLabelPlural={periodLabelPlural}
        onFieldChange={updateField}
        onRowChange={updateRow}
        onCreateProject={createProject}
        onLoadProject={loadProject}
        onDeleteProject={deleteProject}
      />
    </main>
  );
}

export default App;
