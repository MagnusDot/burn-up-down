import React from 'react';
import { formatNumber } from '../lib/burnup';
import { buttonSecondaryClass, eyebrowClass, panelClass } from '../lib/ui';

function makeLine(points, getX, getY) {
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${getX(index)} ${getY(point)}`)
    .join(' ');
}

function InsightCard({ label, value, accent }) {
  const accentClasses = {
    violet:
      'bg-[linear-gradient(180deg,rgba(124,58,237,0.08)_0%,rgba(255,255,255,0.96)_100%)]',
    emerald:
      'bg-[linear-gradient(180deg,rgba(16,185,129,0.08)_0%,rgba(255,255,255,0.96)_100%)]',
    slate:
      'bg-[linear-gradient(180deg,rgba(148,163,184,0.08)_0%,rgba(255,255,255,0.96)_100%)]',
    indigo:
      'bg-[linear-gradient(180deg,rgba(79,70,229,0.08)_0%,rgba(255,255,255,0.96)_100%)]',
  };

  return (
    <article
      className={`${panelClass} rounded-[18px] p-4 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-hover sm:rounded-[20px] sm:p-[18px] ${accentClasses[accent]}`}
    >
      <span className="mb-2.5 block text-[0.86rem] font-semibold text-muted">{label}</span>
      <strong className="block text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-text">
        {value}
      </strong>
    </article>
  );
}

function VisualizationCard({ chartMetrics, metricLabel }) {
  const svgRef = React.useRef(null);
  const { data, baseScope, maxValue, lastScope } = chartMetrics;
  const width = 760;
  const height = 360;
  const compactChart = data.length > 8;
  const padding = { top: 28, right: 24, bottom: 56, left: 36 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const denominator = Math.max(data.length - 1, 1);

  const xForIndex = (index) => padding.left + (innerWidth * index) / denominator;
  const yForValue = (value) =>
    padding.top + innerHeight - (Math.min(value, maxValue) / maxValue) * innerHeight;

  const scopePath = makeLine(data, xForIndex, (point) => yForValue(point.scope));
  const donePath = makeLine(data, xForIndex, (point) => yForValue(point.done));
  const remainingPath = makeLine(data, xForIndex, (point) => yForValue(point.remaining));
  const optimalPath = `M ${xForIndex(0)} ${yForValue(0)} L ${xForIndex(
    data.length - 1,
  )} ${yForValue(lastScope)}`;
  const doneArea = `${donePath} L ${xForIndex(data.length - 1)} ${yForValue(
    0,
  )} L ${xForIndex(0)} ${yForValue(0)} Z`;

  const yTicks = Array.from({ length: 5 }, (_, index) => {
    const value = (maxValue / 4) * index;
    return {
      value,
      y: yForValue(value),
    };
  });

  const exportPng = React.useCallback(() => {
    const svgNode = svgRef.current;
    if (!svgNode) {
      return;
    }

    const clonedSvg = svgNode.cloneNode(true);
    const exportLegendHeight = 56;
    const originalViewBox = svgNode.viewBox.baseVal;
    const svgWidth = originalViewBox?.width || width;
    const svgHeight = originalViewBox?.height || height;

    clonedSvg.setAttribute(
      'viewBox',
      `0 0 ${svgWidth} ${svgHeight + exportLegendHeight}`,
    );

    const translatedGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    translatedGroup.setAttribute('transform', `translate(0 ${exportLegendHeight})`);

    while (clonedSvg.firstChild) {
      translatedGroup.appendChild(clonedSvg.firstChild);
    }

    clonedSvg.appendChild(translatedGroup);

    const legendGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legendGroup.setAttribute('transform', 'translate(24 24)');
    legendGroup.innerHTML = `
      <circle cx="6" cy="6" r="6" fill="#7c3aed"></circle>
      <text x="20" y="10" class="chart-export-label">Scope</text>
      <circle cx="108" cy="6" r="6" fill="#4f46e5"></circle>
      <text x="122" y="10" class="chart-export-label">Done</text>
      <circle cx="206" cy="6" r="6" fill="#10b981"></circle>
      <text x="220" y="10" class="chart-export-label">Remaining</text>
      <circle cx="340" cy="6" r="6" fill="#94a3b8"></circle>
      <text x="354" y="10" class="chart-export-label">Optimale</text>
      <text x="${svgWidth - 24}" y="10" text-anchor="end" class="chart-export-unit">${metricLabel}</text>
    `;
    clonedSvg.insertBefore(legendGroup, translatedGroup);

    const defsNode = clonedSvg.querySelector('defs') || clonedSvg.insertBefore(
      document.createElementNS('http://www.w3.org/2000/svg', 'defs'),
      clonedSvg.firstChild,
    );
    const styleNode = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleNode.textContent = `
      .chart-surface { fill: #ffffff; }
      .chart-grid, .chart-baseline { stroke: #e2e8f0; stroke-width: 1.5; }
      .chart-baseline { stroke-dasharray: 8 8; }
      .chart-area { fill: url(#doneAreaFill); }
      .chart-line { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 4.5; }
      .chart-line-scope { stroke: #7c3aed; }
      .chart-line-done { stroke: #4f46e5; }
      .chart-line-remaining { stroke: #10b981; }
      .chart-line-optimal { stroke: #94a3b8; stroke-dasharray: 10 8; stroke-width: 3; }
      .chart-point { fill: #ffffff; stroke: #4f46e5; stroke-width: 3; }
      .chart-x-label, .chart-y-label {
        fill: #64748b;
        font-size: 12px;
        font-weight: 600;
        font-family: 'Plus Jakarta Sans', Arial, sans-serif;
      }
      .chart-x-label-compact { font-size: 11px; }
      .chart-export-label, .chart-export-unit {
        fill: #64748b;
        font-size: 13px;
        font-weight: 600;
        font-family: 'Plus Jakarta Sans', Arial, sans-serif;
      }
      .chart-export-unit { fill: #4f46e5; }
    `;
    defsNode.appendChild(styleNode);

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(clonedSvg);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1520;
      canvas.height = 720;
      const context = canvas.getContext('2d');

      if (!context) {
        URL.revokeObjectURL(url);
        return;
      }

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = 'burnup-burndown.png';
      link.click();
      URL.revokeObjectURL(url);
    };

    image.src = url;
  }, []);

  return (
    <section className={`${panelClass} min-w-0 rounded-[18px] p-4 sm:rounded-3xl sm:p-5`}>
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-[14px]">
        <div>
          <p className={eyebrowClass}>Visualisation</p>
          <h3 className="text-[1.22rem] font-bold tracking-[-0.02em] text-text">
            Burnup / Burndown
          </h3>
        </div>

        <div className="flex w-full flex-wrap items-start justify-start gap-3 sm:w-auto sm:justify-end">
          <div className="flex flex-wrap gap-x-3 gap-y-2 text-[0.84rem] font-semibold text-muted">
            <span className="inline-flex items-center gap-2"><i className="inline-block h-3 w-3 rounded-full bg-secondary" /> Scope</span>
            <span className="inline-flex items-center gap-2"><i className="inline-block h-3 w-3 rounded-full bg-primary" /> Done</span>
            <span className="inline-flex items-center gap-2"><i className="inline-block h-3 w-3 rounded-full bg-success" /> Remaining</span>
            <span className="inline-flex items-center gap-2"><i className="inline-block h-3 w-3 rounded-full bg-slate-400" /> Optimale</span>
            <span className="inline-flex min-h-9 items-center justify-center rounded-full border border-primary/10 bg-primary/10 px-3 py-2 text-[0.82rem] font-bold text-primary">
              {metricLabel}
            </span>
          </div>
          <button type="button" className={buttonSecondaryClass} onClick={exportPng}>
            Exporter PNG
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto overflow-y-hidden rounded-2xl bg-[linear-gradient(180deg,rgba(248,250,252,0.86)_0%,rgba(255,255,255,0.98)_100%)] p-[6px] sm:p-2.5">
        <svg
          ref={svgRef}
          className="block h-auto min-w-[500px] w-full sm:min-w-[560px] lg:min-w-[640px]"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Graphique burnup et burndown"
        >
          <defs>
            <linearGradient id="doneAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(79, 70, 229, 0.22)" />
              <stop offset="100%" stopColor="rgba(79, 70, 229, 0.02)" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width={width} height={height} className="fill-white" />

          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={padding.left}
                y1={tick.y}
                x2={width - padding.right}
                y2={tick.y}
                className="stroke-border [stroke-width:1.5]"
              />
              <text x={padding.left - 10} y={tick.y + 4} textAnchor="end" className="fill-muted text-[11px] font-semibold sm:text-xs">
                {formatNumber(tick.value)}
              </text>
            </g>
          ))}

          <line
            x1={padding.left}
            y1={yForValue(baseScope)}
            x2={width - padding.right}
            y2={yForValue(baseScope)}
            className="stroke-border [stroke-dasharray:8_8] [stroke-width:1.5]"
          />

          <path d={doneArea} className="fill-[url(#doneAreaFill)]" />
          <path d={optimalPath} className="fill-none stroke-slate-400 [stroke-dasharray:10_8] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:3]" />
          <path d={scopePath} className="fill-none stroke-secondary [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:4.5]" />
          <path d={donePath} className="fill-none stroke-primary [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:4.5]" />
          <path d={remainingPath} className="fill-none stroke-success [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:4.5]" />

          {data.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle cx={xForIndex(index)} cy={yForValue(point.done)} r="5.5" className="fill-white stroke-primary [stroke-width:3]" />
              <text
                x={xForIndex(index)}
                y={height - 18}
                textAnchor="middle"
                className={compactChart ? 'fill-muted text-[11px] font-semibold' : 'fill-muted text-xs font-semibold'}
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}

function PreviewPanel({ title, metricLabel, chartMetrics, periodLabel }) {
  return (
    <section className="relative z-[1] grid gap-6">
      <section className={`${panelClass} grid min-w-0 gap-[14px] rounded-[18px] p-4 sm:gap-[18px] sm:rounded-3xl sm:p-[22px]`}>
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-[14px]">
          <div>
            <p className={eyebrowClass}>Vue partageable</p>
            <h2 className="text-[clamp(1.35rem,7vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.02em] text-text">
              {title}
            </h2>
          </div>
          <span className="inline-flex min-h-8 items-center justify-center rounded-full border border-primary/10 bg-primary/10 px-3 py-1.5 text-[0.82rem] font-bold text-primary sm:min-h-9 sm:px-3">
            {metricLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2 xl:grid-cols-4">
          <InsightCard
            label="Scope final"
            value={formatNumber(chartMetrics.lastScope)}
            accent="violet"
          />
          <InsightCard
            label="Done final"
            value={formatNumber(chartMetrics.lastDone)}
            accent="emerald"
          />
          <InsightCard
            label="Reste a faire"
            value={formatNumber(chartMetrics.lastRemaining)}
            accent="slate"
          />
          <InsightCard
            label="Scope ajoute"
            value={formatNumber(chartMetrics.addedTotal)}
            accent="indigo"
          />
        </div>

        <section className={`${panelClass} rounded-[18px] bg-panel-gradient p-4 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-hover sm:rounded-[22px] sm:p-5`}>
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-[14px]">
            <div>
              <p className={eyebrowClass}>Progression</p>
              <h3 className="text-[1.22rem] font-bold tracking-[-0.02em] text-text">
                {Math.round(chartMetrics.completion)}% complete
              </h3>
            </div>
            <div className="inline-flex min-h-9 items-center rounded-full bg-white/80 px-3 py-2 text-[0.82rem] font-semibold text-muted">
              Lecture par {periodLabel}
            </div>
          </div>

          <div className="my-[18px] h-4 w-full overflow-hidden rounded-full bg-border/90" aria-hidden="true">
            <div
              className="h-full rounded-full bg-brand-gradient shadow-[inset_0_0_12px_rgba(255,255,255,0.15)]"
              style={{ width: `${chartMetrics.completion}%` }}
            />
          </div>

          <p className="text-base leading-[1.7] text-muted">
            Le scope initial reste visible, les ajouts sont integres a la volée
            et le rendu met tout de suite en lumiere la tendance du sprint.
          </p>
        </section>

        <VisualizationCard chartMetrics={chartMetrics} metricLabel={metricLabel} />
      </section>
    </section>
  );
}

export default PreviewPanel;
