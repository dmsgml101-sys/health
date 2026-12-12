import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, ShieldCheck, StepForward, AlertTriangle } from 'lucide-react';

interface ChainBreakSimProps {
  onInteract: () => void;
}

interface Interventions {
  disinfection: boolean; // 병원체/환경 소독 (표면 전파 감소)
  isolation: boolean; // 감염원 조기 등교 중지/격리
  maskVentilation: boolean; // 탈출구·전파경로 차단 (마스크+환기)
  vaccination: boolean; // 감수성 숙주 면역 강화
}

type NodeStatus = 'healthy' | 'infected' | 'protected' | 'isolated';

interface StudentNode {
  id: number;
  label: string;
  x: number;
  y: number;
  wave: number;
  status: NodeStatus;
}

const BASE_GRID: { x: number; y: number; wave: number }[] = Array.from(
  { length: 24 },
  (_, idx) => {
    const col = idx % 6;
    const row = Math.floor(idx / 6);
    const wave =
      idx === 0
        ? 0
        : Math.min(5, Math.floor((col + row) / 1.5) + 1);
    return {
      x: 56 + col * 72,
      y: 52 + row * 68,
      wave,
    };
  }
);

export function ChainBreakSim({ onInteract }: ChainBreakSimProps) {
  const [interventions, setInterventions] = useState<Interventions>({
    disinfection: false,
    isolation: false,
    maskVentilation: false,
    vaccination: false,
  });
  const [day, setDay] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeCount = Object.values(interventions).filter(Boolean).length;

  // Deterministic, pedagogically clear transmission factor based on broken chain links
  const maxReachWave = (() => {
    if (interventions.isolation && interventions.maskVentilation) return 0;
    if (activeCount >= 3) return 1;
    if (activeCount === 2) return 2;
    if (activeCount === 1) return 3;
    return 5;
  })();

  const computeNodes = (currentDay: number): StudentNode[] => {
    return BASE_GRID.map((cell, idx) => {
      if (idx === 0) {
        return {
          id: idx,
          label: '1번',
          x: cell.x,
          y: cell.y,
          wave: cell.wave,
          status: interventions.isolation ? 'isolated' : 'infected',
        };
      }

      // Vaccination protects ~65% of remaining students deterministically
      if (interventions.vaccination && idx % 3 !== 1) {
        return {
          id: idx,
          label: `${idx + 1}`,
          x: cell.x,
          y: cell.y,
          wave: cell.wave,
          status: 'protected',
        };
      }

      // Disinfection blocks surface spread on even-row secondary contacts
      if (interventions.disinfection && idx % 4 === 2 && cell.wave >= 2) {
        return {
          id: idx,
          label: `${idx + 1}`,
          x: cell.x,
          y: cell.y,
          wave: cell.wave,
          status: 'healthy',
        };
      }

      // Mask & ventilation halves droplet reach
      if (interventions.maskVentilation && idx % 2 === 1 && cell.wave >= 1) {
        return {
          id: idx,
          label: `${idx + 1}`,
          x: cell.x,
          y: cell.y,
          wave: cell.wave,
          status: 'healthy',
        };
      }

      const infected = cell.wave <= currentDay && cell.wave <= maxReachWave;
      return {
        id: idx,
        label: `${idx + 1}`,
        x: cell.x,
        y: cell.y,
        wave: cell.wave,
        status: infected ? 'infected' : 'healthy',
      };
    });
  };

  const nodes = computeNodes(day);
  const infectedCount = nodes.filter(
    (n) => n.status === 'infected' || n.status === 'isolated'
  ).length;
  const healthyCount = nodes.filter((n) => n.status === 'healthy').length;
  const protectedCount = nodes.filter((n) => n.status === 'protected').length;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setDay((prev) => {
        if (prev >= 5) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const toggleIntervention = (key: keyof Interventions) => {
    onInteract();
    setInterventions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePlayToggle = () => {
    onInteract();
    if (day >= 5) {
      setDay(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleStep = () => {
    onInteract();
    setIsPlaying(false);
    setDay((prev) => Math.min(5, prev + 1));
  };

  const handleReset = () => {
    onInteract();
    setIsPlaying(false);
    setDay(0);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Stage (Left 7 cols) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              학급 24명 감염 전파 시뮬레이션
            </h2>
            <p className="text-sm text-slate-600">
              연결고리 차단 수칙을 켜고 재생 버튼을 눌러 전파 변화를 관찰하세요.
            </p>
          </div>
          <div className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-800">
            경과: {day} / 5일차
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
          <svg
            viewBox="0 0 470 300"
            className="w-full"
            role="img"
            aria-label="학급 24명 감염 연결고리 시뮬레이션 화면"
          >
            {/* Propagation links from origin when active */}
            {nodes.slice(1).map((node) => {
              const source = nodes[Math.max(0, node.id - 1)];
              const showSpread =
                node.status === 'infected' &&
                (source.status === 'infected' || node.wave === 1);
              return (
                <line
                  key={`link-${node.id}`}
                  x1={source.x}
                  y1={source.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={showSpread ? '#EF4444' : '#E2E8F0'}
                  strokeWidth={showSpread ? '2' : '1'}
                  strokeDasharray={showSpread ? undefined : '3 3'}
                />
              );
            })}

            {nodes.map((node) => {
              const palette =
                node.status === 'infected'
                  ? { fill: '#DC2626', stroke: '#991B1B', text: '#FFFFFF', tag: '감염' }
                  : node.status === 'isolated'
                  ? { fill: '#D97706', stroke: '#92400E', text: '#FFFFFF', tag: '격리' }
                  : node.status === 'protected'
                  ? { fill: '#0284C7', stroke: '#0369A1', text: '#FFFFFF', tag: '면역' }
                  : { fill: '#FFFFFF', stroke: '#0D9488', text: '#0F172A', tag: '건강' };

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="20"
                    fill={palette.fill}
                    stroke={palette.stroke}
                    strokeWidth="2.5"
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill={palette.text}
                    className="font-mono-num text-[11px] font-bold"
                  >
                    {node.id === 0 ? (interventions.isolation ? '격리' : '최초') : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Dual-coded legend + live counters */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>감염/격리</span>
            </div>
            <p className="font-mono-num mt-1 text-xl font-bold text-slate-900">
              {infectedCount}명
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>백신 면역</span>
            </div>
            <p className="font-mono-num mt-1 text-xl font-bold text-slate-900">
              {protectedCount}명
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>건강 유지</span>
            </div>
            <p className="font-mono-num mt-1 text-xl font-bold text-slate-900">
              {healthyCount}명
            </p>
          </div>
        </div>
      </div>

      {/* Control Deck (Right 5 cols) */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            연결고리 차단 스위치
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            끊고 싶은 감염 고리를 직접 선택해 보세요.
          </p>
        </div>

        <div className="space-y-2.5">
          {[
            {
              key: 'isolation' as const,
              title: '고리 2 차단 · 감염원 조기 격리',
              desc: '열이 나는 최초 감염 학생이 등교 중지 후 집에서 휴식합니다.',
            },
            {
              key: 'maskVentilation' as const,
              title: '고리 3·4 차단 · 마스크 + 교실 환기',
              desc: '비말 탈출과 공기 중 전파 경로를 물리적으로 막습니다.',
            },
            {
              key: 'disinfection' as const,
              title: '고리 1·5 차단 · 손 씻기 및 책상 소독',
              desc: '손에 묻은 병원체가 눈·코·입 침입구로 들어가는 것을 막습니다.',
            },
            {
              key: 'vaccination' as const,
              title: '고리 6 차단 · 예방접종(숙주 방어)',
              desc: '학생 다수가 미리 면역을 갖춰 병원체가 정착하지 못합니다.',
            },
          ].map((item) => {
            const active = interventions[item.key];
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => toggleIntervention(item.key)}
                className={`flex min-h-[64px] w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-teal-600 bg-teal-50/80'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
                <span
                  className={`mt-0.5 shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {active ? '차단 중' : '미적용'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Playback controls */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={handlePlayToggle}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>일시정지</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{day >= 5 ? '다시 재생' : '전파 재생'}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleStep}
            disabled={day >= 5}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-45"
          >
            <StepForward className="h-4 w-4" aria-hidden="true" />
            <span>1일 진행</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
          <span className="font-bold text-slate-900">관찰 결과: </span>
          {activeCount === 0
            ? '차단 수칙이 전혀 없으면 5일 만에 학급 전체로 빠르게 퍼집니다.'
            : infectedCount <= 2
            ? `연결고리 ${activeCount}개를 차단해 추가 감염을 거의 완전히 막았습니다!`
            : `연결고리 ${activeCount}개를 차단해 감염 규모를 ${infectedCount}명 수준으로 크게 줄였습니다.`}
        </div>
      </div>
    </div>
  );
}
