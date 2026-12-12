import { useState } from 'react';
import { CheckCircle2, HeartHandshake, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';

interface ResponseDecisionSimProps {
  onInteract: () => void;
}

interface ScenarioOption {
  label: string;
  safetyDelta: number;
  empathyDelta: number;
  isOptimal: boolean;
  feedback: string;
}

interface Scenario {
  id: number;
  situationTitle: string;
  situationBody: string;
  options: ScenarioOption[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    situationTitle: '상황 1 · 등교 준비 중 38.0℃ 발열',
    situationBody:
      '아침에 일어나니 머리가 지끈거리고 체온이 38.0℃입니다. 오늘 모둠 발표가 있어서 꼭 가고 싶은데 어떻게 해야 할까요?',
    options: [
      {
        label: '해열제만 먹고 친구들에게 비밀로 한 채 등교한다.',
        safetyDelta: -30,
        empathyDelta: -10,
        isOptimal: false,
        feedback:
          '해열제로 열만 잠시 낮춘 채 등교하면 반 친구들에게 감염병을 옮길 수 있습니다. 법정 감염병 의심 시 등교 중지는 출석 인정이 됩니다.',
      },
      {
        label: '보호자와 담임선생님께 알리고 등교하지 않고 병원에서 진료받는다.',
        safetyDelta: 25,
        empathyDelta: 20,
        isOptimal: true,
        feedback:
          '정확한 판단입니다! 증상 시 멈추고 진료를 받는 것이 나와 학급 전체를 지키는 가장 책임감 있는 행동입니다.',
      },
    ],
  },
  {
    id: 2,
    situationTitle: '상황 2 · 수업 중 갑작스러운 오한과 기침',
    situationBody:
      '3교시 수업 시간에 갑자기 몸이 떨리고 기침이 멈추지 않습니다. 지금 당장 어떤 순서로 움직여야 할까요?',
    options: [
      {
        label: '먼저 마스크를 코까지 쓰고 선생님께 알린 뒤 보건실 안내를 받는다.',
        safetyDelta: 25,
        empathyDelta: 15,
        isOptimal: true,
        feedback:
          '완벽합니다! 마스크로 비말을 차단하고 선생님께 알려 보건실 일시적 관찰실로 이동하는 것이 학교 대응 원칙입니다.',
      },
      {
        label: '친한 친구에게만 귓속말로 말하고 쉬는 시간까지 참아 본다.',
        safetyDelta: -20,
        empathyDelta: 0,
        isOptimal: false,
        feedback:
          '밀접 접촉인 귓속말은 비말 전파 위험이 크고, 대기하는 동안 교실 내 다른 친구들에게도 퍼질 수 있습니다.',
      },
    ],
  },
  {
    id: 3,
    situationTitle: '상황 3 · 학급 채팅방의 확인되지 않은 소문',
    situationBody:
      '단체 채팅방에 “우리 반 ○○ 때문에 병이 퍼졌다더라, 소금물만 마시면 낫는다”는 근거 없는 글이 올라왔습니다.',
    options: [
      {
        label: '“누구 탓하지 말고, 질병관리청이나 학교 공식 안내를 기다리자”고 알린다.',
        safetyDelta: 25,
        empathyDelta: 30,
        isOptimal: true,
        feedback:
          '훌륭한 마음 방역입니다! 가짜 뉴스(인포데믹)를 차단하고 아픈 친구에 대한 낙인을 막아 안전한 교실 문화를 지켰습니다.',
      },
      {
        label: '재미있어 보여서 다른 반 친구들에게도 캡처해서 전달한다.',
        safetyDelta: -25,
        empathyDelta: -35,
        isOptimal: false,
        feedback:
          '출처 없는 민간요법과 특정인 비난 소문을 퍼뜨리면 친구에게 큰 상처를 주고 올바른 방역 정보 전달도 방해합니다.',
      },
    ],
  },
  {
    id: 4,
    situationTitle: '상황 4 · 격리 해제 후 복귀한 친구 맞이',
    situationBody:
      '독감에서 완전히 회복되어 의사 소견서를 내고 일주일 만에 돌아온 친구가 어색하게 자리에 앉아 있습니다.',
    options: [
      {
        label: '“다 나아서 다행이야! 지난주 수업 필기 같이 보자”며 반갑게 인사한다.',
        safetyDelta: 15,
        empathyDelta: 30,
        isOptimal: true,
        feedback:
          '최고의 대응입니다! 완치된 친구를 따뜻하게 맞아주는 배려가 있어야 앞으로도 누구나 아플 때 숨기지 않고 제때 쉴 수 있습니다.',
      },
      {
        label: '아직 불안하다며 친구 자리 근처를 지나갈 때마다 코를 막고 피한다.',
        safetyDelta: 0,
        empathyDelta: -30,
        isOptimal: false,
        feedback:
          '격리 해제 및 완치된 친구는 전염력이 없습니다. 지나친 회피와 눈치는 친구에게 깊은 마음의 상처를 남깁니다.',
      },
    ],
  },
];

export function ResponseDecisionSim({ onInteract }: ResponseDecisionSimProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<(number | null)[]>(
    Array(SCENARIOS.length).fill(null)
  );

  const currentScenario = SCENARIOS[stepIndex];
  const chosenIdx = selectedOptions[stepIndex];

  const { safetyScore, empathyScore, optimalCount } = selectedOptions.reduce(
    (acc, optIdx, idx) => {
      if (optIdx === null) return acc;
      const opt = SCENARIOS[idx].options[optIdx];
      return {
        safetyScore: Math.max(0, Math.min(100, acc.safetyScore + opt.safetyDelta)),
        empathyScore: Math.max(0, Math.min(100, acc.empathyScore + opt.empathyDelta)),
        optimalCount: acc.optimalCount + (opt.isOptimal ? 1 : 0),
      };
    },
    { safetyScore: 50, empathyScore: 50, optimalCount: 0 }
  );

  const allCompleted = selectedOptions.every((v) => v !== null);

  const handleChoose = (optIndex: number) => {
    onInteract();
    setSelectedOptions((prev) => {
      const next = [...prev];
      next[stepIndex] = optIndex;
      return next;
    });
  };

  const handleReset = () => {
    onInteract();
    setStepIndex(0);
    setSelectedOptions(Array(SCENARIOS.length).fill(null));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left 7 cols: Scenario stage */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-num text-xs font-bold text-teal-700">
            시나리오 {stepIndex + 1} / {SCENARIOS.length}
          </span>
          <div className="flex gap-1.5">
            {SCENARIOS.map((sc, idx) => {
              const answered = selectedOptions[idx] !== null;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  className={`min-h-[36px] min-w-[36px] rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                    idx === stepIndex
                      ? 'border-teal-600 bg-teal-700 text-white'
                      : answered
                      ? 'border-teal-200 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-900 sm:text-xl">
          {currentScenario.situationTitle}
        </h2>
        <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 sm:text-base">
          {currentScenario.situationBody}
        </p>

        <div className="mt-4 space-y-3">
          {currentScenario.options.map((opt, idx) => {
            const isSelected = chosenIdx === idx;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleChoose(idx)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors sm:text-base ${
                  isSelected
                    ? opt.isOptimal
                      ? 'border-teal-600 bg-teal-50 text-teal-950'
                      : 'border-red-500 bg-red-50 text-red-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected &&
                  (opt.isOptimal ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" aria-label="바람직한 선택" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-red-600" aria-label="다시 생각해 볼 선택" />
                  ))}
              </button>
            );
          })}
        </div>

        {chosenIdx !== null && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-900">
              {currentScenario.options[chosenIdx].isOptimal
                ? '결과: 안전한 대응입니다!'
                : '결과: 위험하거나 상처가 될 수 있는 대응입니다.'}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {currentScenario.options[chosenIdx].feedback}
            </p>
            {stepIndex < SCENARIOS.length - 1 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i + 1)}
                className="mt-3 min-h-[44px] rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                다음 상황 보기
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right 5 cols: Live safety & empathy meters */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">학급 안전·배려 지표</h3>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>다시 하기</span>
          </button>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="inline-flex items-center gap-1.5 text-teal-800">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                학교 방역 안전 지수
              </span>
              <span className="font-mono-num text-slate-900">{safetyScore} / 100</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-300"
                style={{ width: `${safetyScore}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="inline-flex items-center gap-1.5 text-sky-800">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                학급 배려·마음 방역 지수
              </span>
              <span className="font-mono-num text-slate-900">{empathyScore} / 100</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-300"
                style={{ width: `${empathyScore}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          <p className="font-bold text-slate-900">
            {allCompleted
              ? `4가지 상황 완료 (${optimalCount} / 4 최선 선택)`
              : '4가지 학교 상황을 모두 선택해 보세요'}
          </p>
          <p className="mt-1">
            감염병 대응은 내 몸을 지키는 ‘신체 방역’과 친구를 감싸 안는 ‘마음 방역’이 함께 갈 때 완성됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
