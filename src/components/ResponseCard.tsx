// src/components/ResponseCard.tsx
'use client';

import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Title,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Title);

type DayObj = { day: string; avg_sentiment: number; credits: number; display_value?: number };

const MULTIPLIER = 40;
const CLAMP = 1000;

export default function ResponseCard({ data }: { data: any }) {
  const last7: DayObj[] = Array.isArray(data.last7) ? data.last7 : [];

  const numeric = useMemo(() => {
    return last7.map((d) => {
      const avg = Number(d.avg_sentiment ?? 0);
      const cr = Number(d.credits ?? 0);
      const serverDisplay = Number(d.display_value ?? NaN);
      const computed = Number.isFinite(serverDisplay) && serverDisplay !== 0
        ? serverDisplay
        : Math.round(avg * cr * MULTIPLIER);
      const visual = Math.max(-CLAMP, Math.min(CLAMP, Number.isFinite(computed) ? computed : 0));
      return { ...d, avg, cr, visual };
    });
  }, [last7]);

  const values = numeric.map((n) => n.visual);
  const maxAbs = Math.max(1, ...values.map((v) => Math.abs(v)));
  const suggestedMax = Math.ceil(maxAbs * 1.25);

  const backgroundColors = values.map((v) =>
    v > 0 ? 'rgba(30,120,255,0.95)' : v < 0 ? 'rgba(20,20,20,0.95)' : 'rgba(200,200,200,0.9)'
  );
  const borderColors = values.map((v) =>
    v > 0 ? 'rgba(10,70,200,1)' : v < 0 ? 'rgba(0,0,0,1)' : 'rgba(160,160,160,1)'
  );

  const labels = last7.map((_, i) => `Day ${i + 1}`);

  const chartData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'daily',
        data: values,
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 1,
        borderRadius: 8,
        maxBarThickness: 40,
      },
    ],
  }), [labels.join(','), values.join(','), backgroundColors.join(',')]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (ctx: any) {
            const idx = ctx.dataIndex;
            const obj = numeric[idx] ?? {};
            const raw = obj.visual ?? 0;
            const avg = (obj.avg ?? 0).toFixed(2);
            const credits = obj.cr ?? 0;
            return ` ${raw >= 0 ? '+' : ''}${raw} · sentiment ${avg} · credits ${credits}`;
          }
        }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { display: false } },
      y: {
        grid: { color: 'rgba(220,220,220,0.45)' },
        ticks: { display: false },
        suggestedMin: -suggestedMax,
        suggestedMax: suggestedMax,
      }
    }
  }), [numeric, suggestedMax]);

  const trend = useMemo(() => {
    const meaningful = numeric.filter((n) => n.avg !== 0 || n.cr !== 0);
    if (meaningful.length === 0) return 'No data';
    if (meaningful.length === 1) return 'Stable';
    let inc = true, dec = true;
    for (let i = 1; i < meaningful.length; i++) {
      if (meaningful[i].visual <= meaningful[i - 1].visual) inc = false;
      if (meaningful[i].visual >= meaningful[i - 1].visual) dec = false;
    }
    if (inc) return 'Increasing';
    if (dec) return 'Decreasing';
    return 'Mixed';
  }, [numeric]);

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xl text-gray-900">
      <div className="mb-3 text-sm text-gray-800 break-words">
        {data.encouragement ?? 'Keep going — you matter.'}
      </div>

      <div className="mb-2 flex items-center justify-between">
        <div className="text-xs font-medium text-gray-600">
          Trend: <span className="font-semibold text-gray-800">{trend}</span>
        </div>
        <div className="text-xs text-gray-500">Last 7 days</div>
      </div>

      <div style={{ height: 220 }} className="w-full">
        <Bar data={chartData as any} options={options} />
      </div>

      <div className="mt-3 text-xs text-gray-500">Streak: {data.streak ?? 0} day(s)</div>
    </div>
  );
}
