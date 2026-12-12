import { useEffect, useRef, useState } from 'react';
import { Droplets, ShieldCheck, Sparkles, Wind, AlertTriangle } from 'lucide-react';

interface HygieneLabSimProps {
  onInteract: () => void;
}

type CoughMode = 'bare' | 'hand' | 'sleeve' | 'mask';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

export function HygieneLabSim({ onInteract }: HygieneLabSimProps) {
  const [labTab, setLabTab] = useState<'droplet' | 'handwash'>('droplet');

  // Tab 1: Cough & Ventilation
  const [coughMode, setCoughMode] = useState<CoughMode>('bare');
  const [ventilationOn, setVentilationOn] = useState(false);
  const [coughTick, setCoughTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 2: Handwashing
  const [washSeconds, setWashSeconds] = useState(5);
  const [useSoap, setUseSoap] = useState(false);

  const reachMeters =
    coughMode === 'bare'
      ? ventilationOn
        ? 1.5
        : 2.0
      : coughMode === 'hand'
      ? 0.9
      : coughMode === 'sleeve'
      ? 0.4
      : 0.2;

  const airRiskLabel =
    coughMode === 'mask'
      ? '매우 낮음 (비말 차단)'
      : coughMode === 'sleeve'
      ? ventilationOn
        ? '낮음 (옷소매+환기)'
        : '보통 (옷소매 가림)'
      : coughMode === 'hand'
      ? '높음 (손 접촉 오염 주의!)'
      : ventilationOn
      ? '높음 (비말 확산)'
      : '매우 높음 (2m 도달)';

  // Handwash germ reduction math (educational model)
  const germRemainingPercent = (() => {
    if (washSeconds === 0) return 100;
    if (!useSoap) {
      // Water alone plateaus around 42% remaining
      const removed = Math.min(58, Math.round(washSeconds * 2.1));
      return Math.max(42, 100 - removed);
    }
    // Soap + 30s removes ~99%
    const removed = Math.min(99, Math.round(18 + washSeconds * 2.7));
    return Math.max(1, 100 - removed);
  })();

  const handSafetyGrade =
    germRemainingPercent <= 5
      ? { text: '안심 위생 (99% 제거)', color: 'text-teal-700', ok: true }
      : germRemainingPercent <= 40
      ? { text: '보통 (30초까지 더 씻기 필요)', color: 'text-amber-700', ok: false }
      : { text: '주의 (비누로 30초 씻기 권장)', color: 'text-red-700', ok: false };

  // Canvas droplet particle animation
  useEffect(() => {
    if (labTab !== 'droplet') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const count =
      coughMode === 'bare'
        ? 65
        : coughMode === 'hand'
        ? 28
        : coughMode === 'sleeve'
        ? 12
        : 4;

    const maxSpeed =
      coughMode === 'bare'
        ? 5.2
        : coughMode === 'hand'
        ? 3.0
        : coughMode === 'sleeve'
        ? 1.7
        : 0.9;

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: 92,
      y: 122 + (Math.random() - 0.5) * 14,
      vx: 0.8 + Math.random() * maxSpeed,
      vy: (Math.random() - 0.5) * (coughMode === 'bare' ? 2.4 : 1.3),
      r: 2.5 + Math.random() * 3.5,
      alpha: 0.9,
    }));

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Background & 1m / 2m distance markers
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, width, height);

      [
        { x: 245, label: '1m' },
        { x: 400, label: '2m (위험 반경)' },
      ].forEach((m) => {
        ctx.strokeStyle = '#CBD5E1';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(m.x, 20);
        ctx.lineTo(m.x, height - 24);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#64748B';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(m.label, m.x + 6, 32);
      });

      // Person silhouette (left)
      ctx.fillStyle = '#0F766E';
      ctx.beginPath();
      ctx.arc(62, 108, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(42, 134, 40, 62);

      // Mask visual
      if (coughMode === 'mask') {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 2.5;
        ctx.fillRect(66, 108, 18, 16);
        ctx.strokeRect(66, 108, 18, 16);
      } else if (coughMode === 'sleeve') {
        ctx.strokeStyle = '#0D9488';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(56, 146);
        ctx.lineTo(84, 114);
        ctx.stroke();
      } else if (coughMode === 'hand') {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(84, 118, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Friend standing at 1.8m
      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.arc(380, 108, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(362, 132, 36, 64);
      ctx.fillStyle = '#334155';
      ctx.font = '600 11px sans-serif';
      ctx.fillText('앞자리 친구', 354, 214);

      // Ventilation airflow arrows
      if (ventilationOn) {
        ctx.strokeStyle = '#0EA5E9';
        ctx.lineWidth = 2;
        [45, 70].forEach((yPos) => {
          ctx.beginPath();
          ctx.moveTo(140, yPos);
          ctx.lineTo(430, yPos - 14);
          ctx.stroke();
        });
      }

      // Animate droplets
      let active = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy + (ventilationOn ? -0.32 : 0.09);
        p.vx *= 0.985;
        p.alpha -= ventilationOn ? 0.018 : 0.008;
        if (p.alpha > 0.03 && p.x < width - 10) {
          active = true;
          ctx.fillStyle = `rgba(220, 38, 38, ${Math.max(0, p.alpha)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (active) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [labTab, coughMode, ventilationOn, coughTick]);

  return (
    <div className="space-y-5">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-100 p-1.5 sm:inline-flex">
        <button
          type="button"
          onClick={() => {
            onInteract();
            setLabTab('droplet');
          }}
          className={`flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            labTab === 'droplet'
              ? 'bg-white text-teal-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Wind className="h-4 w-4" aria-hidden="true" />
          <span>실험 1: 기침·비말 차단 실험</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onInteract();
            setLabTab('handwash');
          }}
          className={`flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            labTab === 'handwash'
              ? 'bg-white text-teal-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Droplets className="h-4 w-4" aria-hidden="true" />
          <span>실험 2: 손 씻기 세균 제거 실험</span>
        </button>
      </div>

      {labTab === 'droplet' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                기침 비말 도달 거리 시각화
              </h2>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setCoughTick((t) => t + 1);
                }}
                className="min-h-[42px] rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                기침 다시 실험하기
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
              <canvas
                ref={canvasRef}
                width={480}
                height={230}
                className="h-auto w-full bg-slate-50"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">비말 최대 도달 거리</p>
                <p className="font-mono-num mt-1 text-xl font-bold text-slate-900">
                  약 {reachMeters.toFixed(1)} m
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">전파 위험 평가</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{airRiskLabel}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
            <h3 className="text-base font-bold text-slate-900">조건 선택하기</h3>

            <div className="grid grid-cols-1 gap-2.5">
              {[
                {
                  id: 'bare' as const,
                  label: '가리지 않고 기침',
                  note: '침방울이 2m 앞자리 친구까지 직진합니다.',
                },
                {
                  id: 'hand' as const,
                  label: '맨손으로 입 가리고 기침',
                  note: '비말은 줄지만 손바닥이 병원체로 오염됩니다.',
                },
                {
                  id: 'sleeve' as const,
                  label: '팔꿈치 안쪽 옷소매 기침',
                  note: '비말 확산을 막고 손도 깨끗하게 유지합니다.',
                },
                {
                  id: 'mask' as const,
                  label: '마스크 코까지 밀착 착용',
                  note: '비말 대부분이 마스크 안쪽에서 차단됩니다.',
                },
              ].map((opt) => {
                const active = coughMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setCoughMode(opt.id);
                      setCoughTick((t) => t + 1);
                    }}
                    className={`min-h-[56px] rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-teal-600 bg-teal-50/80'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{opt.note}</p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={ventilationOn}
              onClick={() => {
                onInteract();
                setVentilationOn((v) => !v);
                setCoughTick((t) => t + 1);
              }}
              className={`flex min-h-[52px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                ventilationOn
                  ? 'border-sky-600 bg-sky-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div>
                <p className="text-sm font-bold text-slate-900">교실 맞통풍 환기</p>
                <p className="text-xs text-slate-600">공기 중 떠도는 미세 침방울을 바깥으로 배출합니다.</p>
              </div>
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  ventilationOn ? 'bg-sky-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {ventilationOn ? '켜짐' : '꺼짐'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Handwashing Germ Simulation Stage */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                손 표면 잔존 세균·바이러스 관찰판
              </h2>
              <span className="font-mono-num text-sm font-bold text-slate-800">
                잔존율 {germRemainingPercent}%
              </span>
            </div>

            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6">
              <svg
                viewBox="0 0 260 220"
                className="h-56 w-full max-w-[280px]"
                role="img"
                aria-label="손 표면 세균 잔존 시각화"
              >
                {/* Palm silhouette */}
                <rect x="78" y="88" width="104" height="96" rx="28" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                <rect x="48" y="108" width="28" height="54" rx="14" transform="rotate(-18 62 135)" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                <rect x="82" y="34" width="20" height="62" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                <rect x="108" y="20" width="20" height="74" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                <rect x="134" y="28" width="20" height="68" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                <rect x="160" y="48" width="18" height="52" rx="9" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />

                {/* Soap foam overlay when soap is active */}
                {useSoap && washSeconds > 0 && (
                  <g fill="#FFFFFF" fillOpacity="0.72" stroke="#38BDF8" strokeWidth="1">
                    <circle cx="98" cy="118" r="14" />
                    <circle cx="132" cy="134" r="18" />
                    <circle cx="158" cy="112" r="12" />
                    <circle cx="116" cy="156" r="13" />
                  </g>
                )}

                {/* Deterministic germ dots proportional to germRemainingPercent */}
                {Array.from({ length: 28 }, (_, i) => {
                  const threshold = Math.round((germRemainingPercent / 100) * 28);
                  if (i >= threshold) return null;
                  const spots = [
                    [95, 110], [120, 125], [148, 108], [162, 138], [105, 148],
                    [138, 155], [92, 52], [118, 36], [144, 44], [169, 64],
                    [62, 132], [114, 96], [134, 98], [154, 152], [96, 168],
                    [126, 168], [150, 126], [92, 74], [118, 66], [144, 72],
                    [169, 82], [108, 132], [142, 136], [88, 132], [122, 108],
                    [165, 118], [60, 118], [132, 145],
                  ];
                  const [gx, gy] = spots[i];
                  return (
                    <circle
                      key={i}
                      cx={gx}
                      cy={gy}
                      r="4.2"
                      fill="#DC2626"
                      stroke="#FFFFFF"
                      strokeWidth="1"
                    />
                  );
                })}
              </svg>

              <div className="mt-3 flex items-center gap-2">
                {handSafetyGrade.ok ? (
                  <ShieldCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
                )}
                <span className={`text-sm font-bold ${handSafetyGrade.color}`}>
                  {handSafetyGrade.text}
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">손 씻기 조건 조절</h3>
              <p className="mt-0.5 text-sm text-slate-600">
                비누 사용 여부와 문지르는 시간을 조절해 보세요.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setUseSoap(false);
                }}
                className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                  !useSoap
                    ? 'border-teal-600 bg-teal-50 text-teal-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                물로만 씻기
              </button>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setUseSoap(true);
                }}
                className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                  useSoap
                    ? 'border-teal-600 bg-teal-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>비누로 6단계 씻기</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <label htmlFor="wash-slider" className="text-sm font-bold text-slate-900">
                  손 씻는 시간
                </label>
                <span className="font-mono-num text-lg font-bold text-teal-700">
                  {washSeconds}초
                </span>
              </div>
              <input
                id="wash-slider"
                type="range"
                min={0}
                max={30}
                step={5}
                value={washSeconds}
                onChange={(e) => {
                  onInteract();
                  setWashSeconds(Number(e.target.value));
                }}
                className="tablet-slider mt-3 w-full"
              />
              <div className="font-mono-num mt-2 flex justify-between text-xs text-slate-500">
                <span>0초</span>
                <span>10초</span>
                <span>20초</span>
                <span className="font-bold text-teal-700">30초 (권장)</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              <p className="font-bold text-slate-900">실험 결론</p>
              <p className="mt-1">
                {!useSoap
                  ? '물로만 씻으면 30초를 씻어도 유분과 손톱 밑 세균이 약 40% 이상 남아 있습니다. 비누를 꼭 사용하세요!'
                  : washSeconds < 30
                  ? '비누를 사용했지만 시간이 부족합니다. 손톱 밑과 엄지까지 30초 이상 문질러야 99% 제거됩니다.'
                  : '비누로 30초 이상 6단계로 씻어 세균과 바이러스를 99% 제거했습니다!'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
