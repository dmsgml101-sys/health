import { useEffect, useState } from 'react';
import { AlertTriangle, Pause, Play, RotateCcw, ShieldCheck, Users } from 'lucide-react';

interface HerdImmunitySimProps {
  onInteract: () => void;
}

type AgentState = 'susceptible' | 'vaccinated' | 'infected' | 'recovered';

interface Agent {
  id: number;
  row: number;
  col: number;
  state: AgentState;
  daysInfected: number;
}

const GRID_SIZE = 7; // 7x7 = 49 students
const TOTAL_AGENTS = GRID_SIZE * GRID_SIZE;

function createPopulation(vaxPercent: number): Agent[] {
  const vaxTarget = Math.round(((TOTAL_AGENTS - 1) * vaxPercent) / 100);
  // Deterministic well-distributed indices using modular stride so changing slider feels smooth
  const candidateIndices = Array.from({ length: TOTAL_AGENTS }, (_, i) => i).filter(
    (i) => i !== 24 // center student (index 24) starts as patient zero
  );
  // Shuffle deterministically based on prime stride
  const ordered = [...candidateIndices].sort(
    (a, b) => ((a * 19 + 7) % 48) - ((b * 19 + 7) % 48)
  );
  const vaxSet = new Set(ordered.slice(0, vaxTarget));

  return Array.from({ length: TOTAL_AGENTS }, (_, id) => ({
    id,
    row: Math.floor(id / GRID_SIZE),
    col: id % GRID_SIZE,
    state: id === 24 ? 'infected' : vaxSet.has(id) ? 'vaccinated' : 'susceptible',
    daysInfected: id === 24 ? 0 : 0,
  }));
}

export function HerdImmunitySim({ onInteract }: HerdImmunitySimProps) {
  const [vaxPercent, setVaxPercent] = useState(50);
  const [contagiousLevel, setContagiousLevel] = useState<'moderate' | 'high'>('moderate');
  const [agents, setAgents] = useState<Agent[]>(() => createPopulation(50));
  const [day, setDay] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const spreadChance = contagiousLevel === 'high' ? 0.55 : 0.34;
  const recommendedThreshold = contagiousLevel === 'high' ? 90 : 75;

  const rebuild = (nextVax: number) => {
    setIsPlaying(false);
    setDay(0);
    setAgents(createPopulation(nextVax));
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setAgents((prev) => {
        let stillInfected = false;
        const next: Agent[] = prev.map((a) => ({ ...a }));

        for (let i = 0; i < prev.length; i++) {
          const agent = prev[i];
          if (agent.state === 'infected') {
            stillInfected = true;
            // Spread to 4-directional & diagonal neighbors
            for (let j = 0; j < prev.length; j++) {
              if (prev[j].state !== 'susceptible') continue;
              const dr = Math.abs(agent.row - prev[j].row);
              const dc = Math.abs(agent.col - prev[j].col);
              if (dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0)) {
                const pseudoRand =
                  ((i * 31 + j * 17 + day * 13) % 100) / 100;
                if (pseudoRand < spreadChance) {
                  next[j].state = 'infected';
                }
              }
            }
            // Recover after 3 ticks
            if (agent.daysInfected >= 2) {
              next[i].state = 'recovered';
            } else {
              next[i].daysInfected = agent.daysInfected + 1;
            }
          }
        }

        if (!stillInfected) {
          setIsPlaying(false);
        }
        return next;
      });
      setDay((d) => d + 1);
    }, 520);

    return () => window.clearInterval(timer);
  }, [isPlaying, day, spreadChance]);

  const counts = agents.reduce(
    (acc, a) => {
      acc[a.state] += 1;
      return acc;
    },
    { susceptible: 0, vaccinated: 0, infected: 0, recovered: 0 }
  );

  const totalEverInfected = counts.infected + counts.recovered;
  const unvaccinatedTotal = TOTAL_AGENTS - counts.vaccinated;
  const unprotectedSpared = counts.susceptible;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Grid Stage (7 cols) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              학교 49명 집단면역 전파 격자
            </h2>
            <p className="text-sm text-slate-600">
              가운데 1명이 감염되었을 때 미접종 학생이 얼마나 보호되는지 확인하세요.
            </p>
          </div>
          <span className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-800">
            {day}일차
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mx-auto grid max-w-[390px] grid-cols-7 gap-2">
            {agents.map((agent) => {
              const style =
                agent.state === 'infected'
                  ? 'border-red-800 bg-red-600 text-white'
                  : agent.state === 'vaccinated'
                  ? 'border-sky-700 bg-sky-600 text-white'
                  : agent.state === 'recovered'
                  ? 'border-amber-700 bg-amber-500 text-white'
                  : 'border-teal-600 bg-white text-slate-700';

              const label =
                agent.state === 'infected'
                  ? '감'
                  : agent.state === 'vaccinated'
                  ? '백'
                  : agent.state === 'recovered'
                  ? '회'
                  : '미';

              return (
                <div
                  key={agent.id}
                  title={`학생 ${agent.id + 1}: ${
                    agent.state === 'infected'
                      ? '감염됨'
                      : agent.state === 'vaccinated'
                      ? '백신 접종'
                      : agent.state === 'recovered'
                      ? '회복됨'
                      : '미접종 건강'
                  }`}
                  className={`flex aspect-square items-center justify-center rounded-lg border-2 text-xs font-bold transition-colors ${style}`}
                >
                  {label}
                </div>
              );
            })}
          </div>

          {/* Explicit text + symbol legend */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-sky-700 bg-sky-600 text-[10px] font-bold text-white">
                백
              </span>
              예방접종 ({counts.vaccinated}명)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-teal-600 bg-white text-[10px] font-bold text-slate-800">
                미
              </span>
              미접종 건강 ({counts.susceptible}명)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-red-800 bg-red-600 text-[10px] font-bold text-white">
                감
              </span>
              감염 중 ({counts.infected}명)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-amber-700 bg-amber-500 text-[10px] font-bold text-white">
                회
              </span>
              회복 ({counts.recovered}명)
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500">누적 감염자</p>
            <p className="font-mono-num mt-1 text-xl font-bold text-red-700">
              {totalEverInfected} / 49명
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500">미접종자 중 안전</p>
            <p className="font-mono-num mt-1 text-xl font-bold text-teal-700">
              {unprotectedSpared} / {unvaccinatedTotal}명
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-1">
            <p className="text-xs font-medium text-slate-500">집단면역 기준</p>
            <p className="font-mono-num mt-1 text-xl font-bold text-sky-700">
              {recommendedThreshold}% 이상
            </p>
          </div>
        </div>
      </div>

      {/* Controls (5 cols) */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">변수 조절</h3>
          <p className="mt-0.5 text-sm text-slate-600">
            예방접종률과 전염력을 바꾸며 집단면역 효과를 실험하세요.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="vax-slider" className="text-sm font-bold text-slate-900">
              학급 예방접종률
            </label>
            <span className="font-mono-num text-lg font-bold text-sky-700">
              {vaxPercent}%
            </span>
          </div>
          <input
            id="vax-slider"
            type="range"
            min={0}
            max={95}
            step={5}
            value={vaxPercent}
            onChange={(e) => {
              onInteract();
              const next = Number(e.target.value);
              setVaxPercent(next);
              rebuild(next);
            }}
            className="tablet-slider mt-3 w-full"
          />
          <div className="font-mono-num mt-2 flex justify-between text-xs text-slate-500">
            <span>0%</span>
            <span>50%</span>
            <span className="font-bold text-sky-700">80%</span>
            <span>95%</span>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-bold text-slate-900">감염병 전염력</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onInteract();
                setContagiousLevel('moderate');
                rebuild(vaxPercent);
              }}
              className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                contagiousLevel === 'moderate'
                  ? 'border-teal-600 bg-teal-50 text-teal-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              보통 (독감형)
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setContagiousLevel('high');
                rebuild(vaxPercent);
              }}
              className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                contagiousLevel === 'high'
                  ? 'border-red-600 bg-red-50 text-red-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              매우 높음 (홍역형)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onInteract();
              if (counts.infected === 0) {
                const fresh = createPopulation(vaxPercent);
                setAgents(fresh);
                setDay(0);
              }
              setIsPlaying((p) => !p);
            }}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>일시정지</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{counts.infected === 0 ? '다시 시작' : '전파 시작'}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              onInteract();
              rebuild(vaxPercent);
            }}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            {vaxPercent >= recommendedThreshold ? (
              <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            )}
            <span>
              {vaxPercent >= recommendedThreshold
                ? '집단면역 형성 구간'
                : '집단면역 부족 구간'}
            </span>
          </div>
          <p className="mt-1.5 text-slate-700">
            {vaxPercent >= recommendedThreshold
              ? '접종자가 방패 역할을 해 병원체가 미접종 학생에게 닿기 전에 전파가 멈춥니다.'
              : `현재 접종률(${vaxPercent}%)에서는 미접종 학생들 사이로 감염이 빠르게 이어질 수 있습니다.`}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>알레르기 등으로 백신을 못 맞는 친구도 높은 접종률 덕분에 보호받습니다.</span>
        </div>
      </div>
    </div>
  );
}
