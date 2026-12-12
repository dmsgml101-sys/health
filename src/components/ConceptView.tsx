import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { LessonData, LessonId } from '../types/lesson';

interface ConceptViewProps {
  lesson: LessonData;
  onGoToSimulation: () => void;
}

const CHAIN_NODES = [
  {
    id: 0,
    short: '1. 병원체',
    role: '질병을 일으키는 세균·바이러스',
    breakTip: '소독·청소·치료로 병원체 수를 줄입니다.',
    cx: 200,
    cy: 46,
  },
  {
    id: 1,
    short: '2. 감염원',
    role: '병원체가 증식해 머무는 사람·음식·물',
    breakTip: '아픈 학생의 등교 중지 및 조기 진료로 차단합니다.',
    cx: 325,
    cy: 112,
  },
  {
    id: 2,
    short: '3. 탈출구',
    role: '기침·재채기·체액 등으로 몸 밖으로 나오는 경로',
    breakTip: '마스크 착용과 옷소매 기침 예절로 막습니다.',
    cx: 325,
    cy: 238,
  },
  {
    id: 3,
    short: '4. 전파 경로',
    role: '비말·공기·오염된 손이나 물건을 통한 이동',
    breakTip: '손 씻기 30초, 맞통풍 환기, 거리 두기로 끊습니다.',
    cx: 200,
    cy: 304,
  },
  {
    id: 4,
    short: '5. 침입구',
    role: '눈·코·입의 점막과 상처 난 피부',
    breakTip: '씻지 않은 손으로 얼굴을 만지지 않는 습관이 핵심입니다.',
    cx: 75,
    cy: 238,
  },
  {
    id: 5,
    short: '6. 감수성 숙주',
    role: '면역력이 약해 병에 걸리기 쉬운 사람',
    breakTip: '예방접종과 충분한 수면·영양으로 방어력을 높입니다.',
    cx: 75,
    cy: 112,
  },
];

const HAND_STEPS = [
  {
    step: 1,
    title: '1단계 · 손바닥 맞대기',
    target: '손바닥 중앙',
    desc: '비누 거품을 충분히 내어 양손 바닥을 마주 대고 문지릅니다.',
  },
  {
    step: 2,
    title: '2단계 · 손등 문지르기',
    target: '양손 손등',
    desc: '한 손의 손바닥으로 다른 손의 손등을 덮어 꼼꼼히 씻습니다.',
  },
  {
    step: 3,
    title: '3단계 · 손가락 사이',
    target: '손가락 틈새',
    desc: '두 손에 깍지를 끼고 손가락 사이사이를 위아래로 문지릅니다.',
  },
  {
    step: 4,
    title: '4단계 · 두 손 모아 마찰',
    target: '손가락 마디',
    desc: '손가락을 서로 맞잡고 반대로 돌려 손가락 마디를 씻습니다.',
  },
  {
    step: 5,
    title: '5단계 · 엄지손가락',
    target: '엄지 주변부',
    desc: '가장 놓치기 쉬운 엄지손가락을 다른 손으로 감싸 돌려가며 씻습니다.',
  },
  {
    step: 6,
    title: '6단계 · 손톱 밑',
    target: '손끝·손톱 밑',
    desc: '손가락 끝을 반대편 손바닥에 대고 원을 그리며 손톱 밑까지 씻습니다.',
  },
];

const RESPONSE_STEPS = [
  {
    id: 0,
    label: '등교 전 자가 점검',
    action: '37.5℃ 이상 발열, 기침, 인후통, 구토·설사가 있으면 등교하지 않습니다.',
    note: '보호자와 담임선생님께 알리고 병원에서 진료를 받습니다. 법정 감염병 진단 시 등교 중지는 출석으로 인정됩니다.',
  },
  {
    id: 1,
    label: '학교 내 증상 발생 시',
    action: '즉시 마스크를 바르게 착용하고 선생님께 말씀드린 뒤 보건실로 갑니다.',
    note: '친구들과 밀접 접촉을 피하고, 보건실 일시적 관찰실에서 보호자가 올 때까지 안전하게 머뭅니다.',
  },
  {
    id: 2,
    label: '회복 후 복귀와 배려',
    action: '완치되어 돌아온 친구를 따뜻하게 맞이하고 밀린 수업 자료를 나눕니다.',
    note: '감염 경로를 캐묻거나 따돌리는 말은 금지! 출처가 불분명한 소문은 공유하지 않습니다.',
  },
];

function LessonInteractiveDiagram({ lessonId }: { lessonId: LessonId }) {
  const [selectedChain, setSelectedChain] = useState(0);
  const [selectedHandStep, setSelectedHandStep] = useState(1);
  const [immunePhase, setImmunePhase] = useState<'primary' | 'secondary'>('primary');
  const [selectedResponse, setSelectedResponse] = useState(0);

  if (lessonId === 1) {
    const active = CHAIN_NODES[selectedChain];
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              감염병 발생 6단계 연결고리 탐구
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              각 고리를 눌러 역할과 차단 방법을 확인하세요.
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-teal-700">
            {selectedChain + 1} / 6 단계
          </span>
        </div>

        <div className="mt-4 flex justify-center">
          <svg
            viewBox="0 0 400 350"
            className="w-full max-w-[400px] select-none"
            role="img"
            aria-label="감염 연결고리 6단계 다이어그램"
          >
            {/* Ring connectors */}
            <polygon
              points="200,46 325,112 325,238 200,304 75,238 75,112"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <circle
              cx="200"
              cy="175"
              r="58"
              fill="#F0FDFA"
              stroke="#99F6E4"
              strokeWidth="1.5"
            />
            <text
              x="200"
              y="168"
              textAnchor="middle"
              className="fill-teal-900 text-[13px] font-bold"
            >
              한 고리만
            </text>
            <text
              x="200"
              y="188"
              textAnchor="middle"
              className="fill-teal-700 text-[13px] font-bold"
            >
              끊어도 예방!
            </text>

            {CHAIN_NODES.map((node, idx) => {
              const isSelected = idx === selectedChain;
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedChain(idx)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={node.short}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedChain(idx);
                    }
                  }}
                >
                  <rect
                    x={node.cx - 56}
                    y={node.cy - 22}
                    width="112"
                    height="44"
                    rx="12"
                    fill={isSelected ? '#0D9488' : '#FFFFFF'}
                    stroke={isSelected ? '#0F766E' : '#CBD5E1'}
                    strokeWidth={isSelected ? '2.5' : '1.5'}
                  />
                  <text
                    x={node.cx}
                    y={node.cy + 5}
                    textAnchor="middle"
                    className={`text-[12.5px] font-semibold ${
                      isSelected ? 'fill-white' : 'fill-slate-800'
                    }`}
                  >
                    {node.short}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
          <p className="text-sm font-bold text-teal-900">{active.short}</p>
          <p className="mt-1 text-sm text-slate-700">{active.role}</p>
          <p className="mt-2 text-sm font-semibold text-teal-800">
            차단 전략: {active.breakTip}
          </p>
        </div>
      </div>
    );
  }

  if (lessonId === 2) {
    const activeHand = HAND_STEPS[selectedHandStep - 1];
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              올바른 손 씻기 6단계 · 사각지대 확인
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              단계를 선택해 중점적으로 씻어야 하는 부위를 확인하세요.
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-teal-700">
            30초 이상 · 비누 필수
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {HAND_STEPS.map((item) => {
            const active = item.step === selectedHandStep;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setSelectedHandStep(item.step)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.step}. {item.target}
              </button>
            );
          })}
        </div>

        {/* Vector hand schematic highlighting the focus zone */}
        <div className="mt-4 flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row">
          <svg
            viewBox="0 0 180 190"
            className="h-44 w-44 shrink-0"
            role="img"
            aria-label="손 씻기 강조 부위 그림"
          >
            {/* Simple anatomical palm & fingers */}
            <rect x="48" y="82" width="76" height="74" rx="22" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            {/* Thumb */}
            <rect x="24" y="96" width="24" height="46" rx="12" transform="rotate(-18 36 118)" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            {/* Index, Middle, Ring, Pinky */}
            <rect x="50" y="34" width="16" height="54" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <rect x="70" y="22" width="16" height="64" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <rect x="90" y="28" width="16" height="60" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <rect x="110" y="46" width="14" height="46" rx="7" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />

            {/* Highlight overlays per step */}
            {selectedHandStep === 1 && (
              <circle cx="86" cy="118" r="24" fill="#0D9488" fillOpacity="0.45" stroke="#0F766E" strokeWidth="2.5" />
            )}
            {selectedHandStep === 2 && (
              <rect x="52" y="86" width="68" height="64" rx="16" fill="#0284C7" fillOpacity="0.35" stroke="#0369A1" strokeWidth="2.5" strokeDasharray="5 3" />
            )}
            {selectedHandStep === 3 && (
              <g fill="#0D9488" fillOpacity="0.65">
                <circle cx="68" cy="75" r="7" />
                <circle cx="88" cy="72" r="7" />
                <circle cx="108" cy="76" r="7" />
              </g>
            )}
            {selectedHandStep === 4 && (
              <g fill="#0D9488" fillOpacity="0.6" stroke="#0F766E" strokeWidth="1.5">
                <rect x="49" y="52" width="18" height="14" rx="5" />
                <rect x="69" y="45" width="18" height="14" rx="5" />
                <rect x="89" y="48" width="18" height="14" rx="5" />
                <rect x="109" y="60" width="16" height="12" rx="5" />
              </g>
            )}
            {selectedHandStep === 5 && (
              <rect x="20" y="92" width="32" height="54" rx="14" transform="rotate(-18 36 118)" fill="#0D9488" fillOpacity="0.55" stroke="#0F766E" strokeWidth="2.5" />
            )}
            {selectedHandStep === 6 && (
              <g fill="#DC2626" fillOpacity="0.7" stroke="#991B1B" strokeWidth="1.5">
                <circle cx="58" cy="40" r="7" />
                <circle cx="78" cy="28" r="7" />
                <circle cx="98" cy="34" r="7" />
                <circle cx="117" cy="52" r="6" />
              </g>
            )}
          </svg>

          <div className="flex-1">
            <p className="text-base font-bold text-slate-900">{activeHand.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {activeHand.desc}
            </p>
            <p className="mt-2.5 text-xs font-medium text-teal-800">
              핵심 포인트: {activeHand.target} 부위를 비누 거품으로 5초씩 꼼꼼히 문지르세요.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (lessonId === 3) {
    const isPrimary = immunePhase === 'primary';
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              면역 기억과 항체 반응 속도 비교
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              예방접종(1차 훈련) 후 실제 병원체가 침입했을 때의 방어 속도를 비교하세요.
            </p>
          </div>
          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setImmunePhase('primary')}
              className={`min-h-[40px] rounded-md px-3 text-xs font-semibold transition-colors sm:text-sm ${
                isPrimary ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              1차 훈련 (백신 접종)
            </button>
            <button
              type="button"
              onClick={() => setImmunePhase('secondary')}
              className={`min-h-[40px] rounded-md px-3 text-xs font-semibold transition-colors sm:text-sm ${
                !isPrimary ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              2차 침입 (기억세포 방어)
            </button>
          </div>
        </div>

        <div className="mt-4">
          <svg
            viewBox="0 0 420 210"
            className="w-full rounded-xl border border-slate-200 bg-slate-50"
            role="img"
            aria-label="1차 및 2차 면역 항체 반응 곡선"
          >
            {/* Grid */}
            <line x1="48" y1="170" x2="396" y2="170" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="48" y1="24" x2="48" y2="170" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="48" y1="70" x2="396" y2="70" stroke="#CBD5E1" strokeDasharray="4 4" />
            <text x="54" y="64" className="fill-slate-500 text-[10px]">충분한 방어 항체 수준</text>
            <text x="16" y="100" transform="rotate(-90 16 100)" className="fill-slate-600 text-[11px] font-medium">
              혈중 항체 농도
            </text>
            <text x="215" y="194" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              시간 경과 (일)
            </text>

            {/* Primary response curve */}
            <path
              d="M 48 168 Q 92 166 125 130 Q 150 96 175 112 Q 200 132 230 138"
              fill="none"
              stroke={isPrimary ? '#0D9488' : '#94A3B8'}
              strokeWidth={isPrimary ? '4' : '2'}
            />
            {/* Secondary response curve */}
            <path
              d="M 230 138 Q 252 135 270 40 Q 288 26 320 42 Q 360 60 392 66"
              fill="none"
              stroke={!isPrimary ? '#0284C7' : '#CBD5E1'}
              strokeWidth={!isPrimary ? '4' : '2'}
            />

            <circle cx="90" cy="164" r="5" fill="#0D9488" />
            <text x="90" y="185" textAnchor="middle" className="fill-teal-800 text-[10px] font-bold">
              백신 접종
            </text>

            <circle cx="242" cy="136" r="5" fill="#DC2626" />
            <text x="248" y="185" textAnchor="middle" className="fill-red-700 text-[10px] font-bold">
              실제 병원체 침입
            </text>
          </svg>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          {isPrimary ? (
            <>
              <p className="text-sm font-bold text-teal-800">
                1단계: 약해진 항원으로 안전하게 기억세포 만들기
              </p>
              <p className="mt-1 text-sm text-slate-700">
                백신을 맞으면 몸이 약 1~2주에 걸쳐 항체를 만들고, 병원체의 생김새를 기억하는 ‘기억세포’를 저장합니다. 병을 앓지 않고도 훈련을 마칩니다.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-sky-800">
                2단계: 실제 침입 시 며칠 만에 폭발적 방어!
              </p>
              <p className="mt-1 text-sm text-slate-700">
                기억세포가 즉시 작동해 1차 때보다 훨씬 빠르고 대량의 항체를 만들어 병원체가 증식하기 전에 제압합니다.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  // Lesson 4 diagram
  const activeStep = RESPONSE_STEPS[selectedResponse];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          상황별 학교 감염병 대응 흐름도
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          각 상황 단계를 눌러 안전 수칙과 배려 방법을 확인하세요.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        {RESPONSE_STEPS.map((step, idx) => {
          const active = idx === selectedResponse;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setSelectedResponse(idx)}
              className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                active
                  ? 'border-teal-600 bg-teal-50 text-teal-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="text-sm font-bold sm:text-base">
                {idx + 1}. {step.label}
              </span>
              <span className="text-xs font-semibold text-teal-700">
                {active ? '선택됨' : '자세히 보기'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/60 p-4">
        <p className="text-sm font-bold text-teal-900">{activeStep.action}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{activeStep.note}</p>
      </div>
    </div>
  );
}

export function ConceptView({ lesson, onGoToSimulation }: ConceptViewProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left column: Intro + Interactive Diagram */}
      <div className="space-y-5 lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                이번 차시 핵심 개념
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                {lesson.conceptIntro}
              </p>
            </div>
          </div>
        </div>

        <LessonInteractiveDiagram lessonId={lesson.id} />

        {/* Misconception card without thick left border */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="space-y-2 text-sm leading-relaxed">
              <p className="font-bold text-amber-950">오개념 바로잡기</p>
              <p className="text-amber-900">
                <span className="font-semibold">잘못된 생각:</span> {lesson.misconception.myth}
              </p>
              <p className="text-slate-800">
                <span className="font-semibold text-teal-800">올바른 사실:</span>{' '}
                {lesson.misconception.fact}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Bite-sized concept cards + Next CTA */}
      <div className="space-y-4 lg:col-span-5">
        {lesson.conceptPoints.map((point) => (
          <article
            key={point.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
          >
            <h3 className="text-base font-bold text-slate-900">{point.title}</h3>
            <p className="mt-1.5 text-sm font-medium text-teal-800">{point.summary}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{point.detail}</p>
            <p className="mt-2.5 border-t border-slate-100 pt-2 text-xs text-slate-500">
              {point.example}
            </p>
          </article>
        ))}

        <div className="pt-2">
          <button
            type="button"
            onClick={onGoToSimulation}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>개념 확인 완료 · 시뮬레이션 시작하기</span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
