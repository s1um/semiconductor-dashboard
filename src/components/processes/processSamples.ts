import type { TrendPoint } from "../charts/ParameterTrendChart";

/**
 * PR #5 규격에 맞춘 임시 화면 표시용 샘플 데이터.
 * B(data-server / src/lib/types.ts)와 C(DB / queries.ts) 작업이 머지되면 이 파일만 실데이터로 교체한다.
 */
export type ProcessSlug = "photo" | "etch" | "dep" | "eds";
export type ProcessCode = "PHOTO" | "ETCH" | "DEP" | "EDS";
export type MetricStatus = "NORMAL" | "WARNING" | "CRITICAL";

export type ProcessParameterSpec = {
  parameter: string;
  label: string;
  unit: string;
  current: number;
  lotId: string;
  waferId: string;
  stepNo: number;
  equipmentId: string;
  lcl: number | null;
  ucl: number | null;
  lsl: number | null;
  usl: number | null;
  status: MetricStatus;
  normalText: string;
  points: TrendPoint[];
};

export type ProcessStepInfo = {
  order: string;
  name: string;
  equipment: string;
  note: string;
  state: "normal" | "warn" | "danger";
};

export type LotResultRow = {
  lotId: string;
  waferId: string;
  stepNo: number;
  equipmentId: string;
  upstreamRef: string;
  primaryMetric: string;
  primaryValue: string;
  secondaryMetric: string;
  secondaryValue: string;
  limitNote: string;
  outcome: "양품" | "재작업 대기" | "투입 보류(HOLD)" | "불량(복구 불가)" | "보류 검토" | "재검사 필요";
  status: MetricStatus;
};

export type ProcessAlertRow = {
  id: string;
  lotId: string;
  waferId: string;
  stepNo: number;
  equipmentId: string;
  parameter: string;
  measured: string;
  normalRange: string;
  phase: "사전 신호" | "검사 결과";
  defectType: string;
  status: Exclude<MetricStatus, "NORMAL">;
  priority: number;
  notifyTo: string;
  immediateAction: string;
  time: string;
};

export type ReferenceSpecItem = {
  item: string;
  kind: "사전 신호" | "결과";
  normalRange: string;
  sourceType: "문헌값" | "가정값" | "혼합";
  detail: string;
  url?: string;
};

export type ProcessPageData = {
  slug: ProcessSlug;
  code: ProcessCode;
  title: string;
  summary: string;
  reworkable: boolean | null;
  reworkBadge: string;
  reworkDescription: string;
  kpis: {
    goodRate: string;
    goodRateNote: string;
    actionCountLabel: string;
    actionCountValue: string;
    actionCountNote: string;
    actionTone: "plain" | "warn" | "good";
    activeLots: string;
    alertCount: string;
  };
  steps: ProcessStepInfo[];
  gateHint: string;
  parameters: ProcessParameterSpec[];
  lotTableHeaders: {
    primary: string;
    secondary: string;
    upstream: string;
  };
  lots: LotResultRow[];
  alerts: ProcessAlertRow[];
  references: ReferenceSpecItem[];
  waferMap?: {
    lotId: string;
    waferId: string;
    patternLabel: string;
    grid: number[][];
  };
};

export const PROCESS_SLUGS: readonly ProcessSlug[] = ["photo", "etch", "dep", "eds"];

const EDS_RING_MAP: number[][] = [
  [0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0],
  [0, 0, 2, 1, 1, 1, 1, 1, 2, 0, 0],
  [0, 2, 1, 1, 1, 1, 1, 1, 1, 2, 0],
  [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [0, 2, 1, 1, 1, 1, 1, 1, 1, 2, 0],
  [0, 0, 2, 1, 1, 1, 1, 1, 2, 0, 0],
  [0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0],
];

export const PROCESS_DATA: Record<ProcessSlug, ProcessPageData> = {
  photo: {
    slug: "photo",
    code: "PHOTO",
    title: "3. 포토 (Photolithography)",
    summary: "빛과 감광액(PR)으로 웨이퍼 위에 회로 무늬를 그리는 공정",
    reworkable: true,
    reworkBadge: "재작업 가능 (PR 박리 후 재진행)",
    reworkDescription: "식각 전에 발견한 초점·정렬·굵기 불량은 감광액을 벗겨 내고 다시 노광할 수 있어요.",
    kpis: {
      goodRate: "75.0%",
      goodRateNote: "최근 4개 로트 기준 (예시)",
      actionCountLabel: "재작업·보류 대기",
      actionCountValue: "2장",
      actionCountNote: "식각 투입 전 HOLD 1 · 재작업 1",
      actionTone: "warn",
      activeLots: "4개",
      alertCount: "3건",
    },
    steps: [
      { order: "①", name: "도포", equipment: "트랙 (Track)", note: "감광액 얇게 바르기", state: "normal" },
      { order: "②", name: "노광", equipment: "노광기 · 마스크", note: "빛으로 무늬 옮기기", state: "warn" },
      { order: "③", name: "현상", equipment: "트랙 (Track)", note: "약품으로 무늬 드러내기", state: "normal" },
      { order: "④", name: "검사", equipment: "CD-SEM · Overlay", note: "위치·굵기 확인 (마지막 관문)", state: "warn" },
    ],
    gateHint: "정렬(Overlay) 어긋남은 ④ 검사 단계에서 가장 먼저 감지돼요. 기준 초과 시 식각 투입 전 HOLD로 막아 재작업해요.",
    parameters: [
      {
        parameter: "focus",
        label: "초점 (focus)",
        unit: "nm",
        current: 112,
        lotId: "L004",
        waferId: "W05",
        stepNo: 3,
        equipmentId: "PHOTO-SCN-01",
        lcl: -50,
        ucl: 50,
        lsl: -100,
        usl: 100,
        status: "CRITICAL",
        normalText: "±100nm (주의 ±50nm)",
        points: [
          { label: "10:00", value: 12 },
          { label: "10:10", value: 24 },
          { label: "10:20", value: 48 },
          { label: "10:30", value: 78 },
          { label: "10:40", value: 112 },
        ],
      },
      {
        parameter: "dose",
        label: "노광량 (dose)",
        unit: "mJ/cm²",
        current: 26.8,
        lotId: "L003",
        waferId: "W02",
        stepNo: 3,
        equipmentId: "PHOTO-SCN-01",
        lcl: 18,
        ucl: 26,
        lsl: 15,
        usl: 30,
        status: "WARNING",
        normalText: "15~30 mJ/cm²",
        points: [
          { label: "10:00", value: 22.1 },
          { label: "10:10", value: 23.0 },
          { label: "10:20", value: 24.4 },
          { label: "10:30", value: 25.8 },
          { label: "10:40", value: 26.8 },
        ],
      },
      {
        parameter: "peb_temp",
        label: "베이크 온도 (peb_temp)",
        unit: "℃",
        current: 100.2,
        lotId: "L002",
        waferId: "W01",
        stepNo: 3,
        equipmentId: "PHOTO-TRK-01",
        lcl: 94,
        ucl: 106,
        lsl: 90,
        usl: 110,
        status: "NORMAL",
        normalText: "90~110℃",
        points: [
          { label: "10:00", value: 99.8 },
          { label: "10:10", value: 100.1 },
          { label: "10:20", value: 99.9 },
          { label: "10:30", value: 100.4 },
          { label: "10:40", value: 100.2 },
        ],
      },
      {
        parameter: "overlay",
        label: "정렬 오차 (overlay)",
        unit: "nm",
        current: 2.9,
        lotId: "L004",
        waferId: "W05",
        stepNo: 3,
        equipmentId: "PHOTO-MET-01",
        lcl: null,
        ucl: 2.0,
        lsl: null,
        usl: 2.5,
        status: "CRITICAL",
        normalText: "2.5nm 이하 (상한만)",
        points: [
          { label: "10:00", value: 1.1 },
          { label: "10:10", value: 1.4 },
          { label: "10:20", value: 1.9 },
          { label: "10:30", value: 2.3 },
          { label: "10:40", value: 2.9 },
        ],
      },
      {
        parameter: "spin_speed",
        label: "회전 속도 (spin_speed)",
        unit: "rpm",
        current: 2510,
        lotId: "L001",
        waferId: "W01",
        stepNo: 3,
        equipmentId: "PHOTO-TRK-01",
        lcl: 1900,
        ucl: 3100,
        lsl: 1500,
        usl: 3500,
        status: "NORMAL",
        normalText: "1,500~3,500 rpm",
        points: [
          { label: "10:00", value: 2495 },
          { label: "10:10", value: 2502 },
          { label: "10:20", value: 2488 },
          { label: "10:30", value: 2505 },
          { label: "10:40", value: 2510 },
        ],
      },
    ],
    lotTableHeaders: {
      primary: "선폭 (CD)",
      secondary: "정렬 오차 (Overlay)",
      upstream: "앞 공정(산화) 참고",
    },
    lots: [
      {
        lotId: "L004",
        waferId: "W05",
        stepNo: 3,
        equipmentId: "PHOTO-MET-01",
        upstreamRef: "산화막 49.8nm (정상)",
        primaryMetric: "cd",
        primaryValue: "22.8 nm",
        secondaryMetric: "overlay",
        secondaryValue: "2.9 nm",
        limitNote: "CD 20±2 / Overlay ≤2.5",
        outcome: "투입 보류(HOLD)",
        status: "CRITICAL",
      },
      {
        lotId: "L003",
        waferId: "W02",
        stepNo: 3,
        equipmentId: "PHOTO-MET-01",
        upstreamRef: "산화막 50.1nm (정상)",
        primaryMetric: "cd",
        primaryValue: "21.9 nm",
        secondaryMetric: "overlay",
        secondaryValue: "2.1 nm",
        limitNote: "주의(UCL 2.0 초과)",
        outcome: "재작업 대기",
        status: "WARNING",
      },
      {
        lotId: "L002",
        waferId: "W01",
        stepNo: 3,
        equipmentId: "PHOTO-MET-01",
        upstreamRef: "산화막 50.0nm (정상)",
        primaryMetric: "cd",
        primaryValue: "20.2 nm",
        secondaryMetric: "overlay",
        secondaryValue: "1.3 nm",
        limitNote: "모두 기준 이내",
        outcome: "양품",
        status: "NORMAL",
      },
      {
        lotId: "L001",
        waferId: "W01",
        stepNo: 3,
        equipmentId: "PHOTO-MET-01",
        upstreamRef: "산화막 49.6nm (정상)",
        primaryMetric: "cd",
        primaryValue: "19.8 nm",
        secondaryMetric: "overlay",
        secondaryValue: "1.1 nm",
        limitNote: "모두 기준 이내",
        outcome: "양품",
        status: "NORMAL",
      },
    ],
    alerts: [
      {
        id: "p-1",
        lotId: "L004",
        waferId: "W05",
        stepNo: 3,
        equipmentId: "PHOTO-MET-01",
        parameter: "overlay",
        measured: "2.9 nm",
        normalRange: "2.5nm 이하",
        phase: "검사 결과",
        defectType: "정렬 불량 (재작업 가능)",
        status: "CRITICAL",
        priority: 2,
        notifyTo: "포토 작업자 · 식각 담당자",
        immediateAction: "식각 투입 보류(HOLD) → PR 박리·재노광",
        time: "10:40",
      },
      {
        id: "p-2",
        lotId: "L004",
        waferId: "W05",
        stepNo: 3,
        equipmentId: "PHOTO-SCN-01",
        parameter: "focus",
        measured: "112 nm",
        normalRange: "±100 nm",
        phase: "사전 신호",
        defectType: "초점 불량 예상",
        status: "CRITICAL",
        priority: 2,
        notifyTo: "설비 엔지니어",
        immediateAction: "노광기 초점 재보정 및 CD 계측 확인",
        time: "10:38",
      },
      {
        id: "p-3",
        lotId: "L003",
        waferId: "W02",
        stepNo: 3,
        equipmentId: "PHOTO-SCN-01",
        parameter: "dose",
        measured: "26.8 mJ/cm²",
        normalRange: "주의 18~26 / 규격 15~30",
        phase: "사전 신호",
        defectType: "굵기(CD) 불량 주의",
        status: "WARNING",
        priority: 3,
        notifyTo: "포토 작업자",
        immediateAction: "추이 주시 및 다음 웨이퍼 CD 확인",
        time: "10:35",
      },
    ],
    references: [
      {
        item: "포토 공정 원리 · 불량 유형",
        kind: "결과",
        normalRange: "도포 → 노광 → 현상 → 검사",
        sourceType: "문헌값",
        detail: "SK하이닉스 뉴스룸 포토 공정 입문 및 12-28 특강 슬라이드 (초점·정렬·굵기 불량, 재작업 가능)",
        url: "https://news.skhynix.co.kr/post/jeonginseong-column-photo",
      },
      {
        item: "노광량 (dose) · 초점 (focus)",
        kind: "사전 신호",
        normalRange: "15~30 mJ/cm² / ±100 nm",
        sourceType: "혼합",
        detail: "ArF 액침(193nm) 문헌 일반 범위. 주의(LCL/UCL) 기준선은 시연용 가정값",
      },
      {
        item: "베이크 온도 (peb_temp) · 회전 속도 (spin_speed)",
        kind: "사전 신호",
        normalRange: "90~110℃ / 1,500~3,500 rpm",
        sourceType: "혼합",
        detail: "ArF 문헌 일반 범위. 주의(LCL/UCL) 기준선은 시연용 가정값",
      },
      {
        item: "선폭 (cd) · 정렬 오차 (overlay)",
        kind: "결과",
        normalRange: "CD 20±2 nm / Overlay 2.5 nm 이하",
        sourceType: "혼합",
        detail: "Overlay는 ArF 문헌값(상한만 적용, lcl/lsl=null). 시연 목표 CD 20±2는 가정값",
      },
    ],
  },
  etch: {
    slug: "etch",
    code: "ETCH",
    title: "4. 식각 (Etching)",
    summary: "감광액 무늬를 따라 불필요한 막을 깎아 내는 공정 (되돌릴 수 없음)",
    reworkable: false,
    reworkBadge: "복구 불가 (즉시 정지 · 폐기 검토)",
    reworkDescription: "식각에서 덜 깎이거나 너무 깎이면 되돌릴 수 없어요. 이상 시 멈추는 시점(종료)이 가장 중요해요.",
    kpis: {
      goodRate: "66.7%",
      goodRateNote: "최근 3개 로트 기준 (예시)",
      actionCountLabel: "폐기 위험 (복구 불가)",
      actionCountValue: "1장",
      actionCountNote: "최우선 정지·격리 대상",
      actionTone: "warn",
      activeLots: "3개",
      alertCount: "2건",
    },
    steps: [
      { order: "①", name: "넣기", equipment: "챔버", note: "웨이퍼 1장 투입", state: "normal" },
      { order: "②", name: "진공", equipment: "진공 펌프", note: "공기 빼내기", state: "normal" },
      { order: "③", name: "플라즈마", equipment: "RIE · ICP 식각기", note: "가스에 전기 가하기", state: "danger" },
      { order: "④", name: "깎기", equipment: "플라즈마 이온", note: "열린 막만 제거", state: "danger" },
      { order: "⑤", name: "종료", equipment: "엔드포인트 감지", note: "알맞은 때에 멈춤", state: "warn" },
    ],
    gateHint: "식각은 복구할 수 없으므로 알림 우선순위 1순위예요. 앞 공정(산화·포토) 참고 이력을 함께 열어 원인을 추적해요.",
    parameters: [
      {
        parameter: "pressure",
        label: "챔버 압력 (pressure)",
        unit: "mTorr",
        current: 108,
        lotId: "L002",
        waferId: "W03",
        stepNo: 4,
        equipmentId: "ETCH-02",
        lcl: 15,
        ucl: 85,
        lsl: 5,
        usl: 100,
        status: "CRITICAL",
        normalText: "5~100 mTorr",
        points: [
          { label: "10:00", value: 24 },
          { label: "10:10", value: 42 },
          { label: "10:20", value: 71 },
          { label: "10:30", value: 92 },
          { label: "10:40", value: 108 },
        ],
      },
      {
        parameter: "rf_power",
        label: "RF 파워 (rf_power)",
        unit: "W",
        current: 610,
        lotId: "L002",
        waferId: "W03",
        stepNo: 4,
        equipmentId: "ETCH-02",
        lcl: 150,
        ucl: 850,
        lsl: 50,
        usl: 1000,
        status: "NORMAL",
        normalText: "50~1000 W",
        points: [
          { label: "10:00", value: 580 },
          { label: "10:10", value: 595 },
          { label: "10:20", value: 602 },
          { label: "10:30", value: 605 },
          { label: "10:40", value: 610 },
        ],
      },
      {
        parameter: "temp",
        label: "척/웨이퍼 온도 (temp)",
        unit: "℃",
        current: 52,
        lotId: "L001",
        waferId: "W01",
        stepNo: 4,
        equipmentId: "ETCH-01",
        lcl: 0,
        ucl: 50,
        lsl: -10,
        usl: 60,
        status: "WARNING",
        normalText: "-10~60℃",
        points: [
          { label: "10:00", value: 38 },
          { label: "10:10", value: 41 },
          { label: "10:20", value: 45 },
          { label: "10:30", value: 49 },
          { label: "10:40", value: 52 },
        ],
      },
    ],
    lotTableHeaders: {
      primary: "식각 속도 / 상태",
      secondary: "비균일도",
      upstream: "앞 공정(산화·포토) 참고",
    },
    lots: [
      {
        lotId: "L002",
        waferId: "W03",
        stepNo: 4,
        equipmentId: "ETCH-02",
        upstreamRef: "산화 44.9nm(편차) · 포토 정상",
        primaryMetric: "etch_rate",
        primaryValue: "과식각 위험",
        secondaryMetric: "non_uniformity",
        secondaryValue: "6.1%",
        limitNote: "압력 USL 100 mTorr 초과",
        outcome: "불량(복구 불가)",
        status: "CRITICAL",
      },
      {
        lotId: "L001",
        waferId: "W01",
        stepNo: 4,
        equipmentId: "ETCH-01",
        upstreamRef: "산화 50.0nm · 포토 정상",
        primaryMetric: "etch_rate",
        primaryValue: "정상",
        secondaryMetric: "non_uniformity",
        secondaryValue: "2.4%",
        limitNote: "기준 이내",
        outcome: "양품",
        status: "NORMAL",
      },
    ],
    alerts: [
      {
        id: "e-1",
        lotId: "L002",
        waferId: "W03",
        stepNo: 4,
        equipmentId: "ETCH-02",
        parameter: "pressure",
        measured: "108 mTorr",
        normalRange: "5~100 mTorr",
        phase: "검사 결과",
        defectType: "너무 깎임·모양 불량 (복구 불가)",
        status: "CRITICAL",
        priority: 1,
        notifyTo: "식각 작업자 · 관리자 (1순위)",
        immediateAction: "설비 즉시 정지 및 해당 웨이퍼 격리·폐기 검토",
        time: "10:40",
      },
      {
        id: "e-2",
        lotId: "L001",
        waferId: "W01",
        stepNo: 4,
        equipmentId: "ETCH-01",
        parameter: "temp",
        measured: "52 ℃",
        normalRange: "주의 0~50 / 규격 -10~60℃",
        phase: "사전 신호",
        defectType: "냉각 저하 주의",
        status: "WARNING",
        priority: 3,
        notifyTo: "설비 엔지니어",
        immediateAction: "Flowcool 헬륨 유량·압력 모니터링",
        time: "10:36",
      },
    ],
    references: [
      {
        item: "식각 원리 · 습식/건식 차이",
        kind: "결과",
        normalRange: "복구 불가 공정",
        sourceType: "문헌값",
        detail: "SK하이닉스 뉴스룸 식각 및 12-28 특강 슬라이드 (덜 깎임·너무 깎임·모양 불량)",
        url: "https://news.skhynix.co.kr/?p=13857",
      },
      {
        item: "압력 · RF 파워 · 온도 · Flowcool",
        kind: "사전 신호",
        normalRange: "5~100 mTorr / 50~1000 W / -10~60℃",
        sourceType: "혼합",
        detail: "PHM 2018 데이터 챌린지 구조 참고. 시연 LCL/UCL은 가정값",
        url: "https://phmsociety.org/wp-content/uploads/2018/05/PHM-Data-Challenge-2018-vFinal-v2_0.pdf",
      },
    ],
  },
  dep: {
    slug: "dep",
    code: "DEP",
    title: "5. 증착 · 산화 (Deposition)",
    summary: "웨이퍼 위에 절연막·전도막을 고르게 쌓는 공정 (C 담당 화면 초안)",
    reworkable: null,
    reworkBadge: "보류 검토 · 재측정 필요",
    reworkDescription: "두께 편차·미달 시 규격 이탈 로트를 보류하고 원인 변수와 앞 공정 상태를 점검해요.",
    kpis: {
      goodRate: "50.0%",
      goodRateNote: "시연 예시 (2개 로트)",
      actionCountLabel: "보류 검토",
      actionCountValue: "1장",
      actionCountNote: "두께 불균일도 주의",
      actionTone: "warn",
      activeLots: "2개",
      alertCount: "1건",
    },
    steps: [
      { order: "①", name: "투입", equipment: "PECVD · 열산화로", note: "챔버 안 웨이퍼 정렬", state: "normal" },
      { order: "②", name: "증착", equipment: "PECVD", note: "온도·압력·가스·RF 제어", state: "normal" },
      { order: "③", name: "두께 측정", equipment: "타원편광계", note: "평균 두께·불균일도 확인", state: "warn" },
    ],
    gateHint: "불균일도(non_uniformity)는 상한만 있는 지표라 lcl·lsl을 null로 보내고 차트에 상한선만 그려요.",
    parameters: [
      {
        parameter: "temperature",
        label: "증착 온도 (temperature)",
        unit: "℃",
        current: 351,
        lotId: "L002",
        waferId: "W03",
        stepNo: 2,
        equipmentId: "DEP-PECVD-01",
        lcl: 345,
        ucl: 355,
        lsl: 340,
        usl: 360,
        status: "NORMAL",
        normalText: "340~360℃ (주의 345~355)",
        points: [
          { label: "10:00", value: 349.5 },
          { label: "10:10", value: 350.2 },
          { label: "10:20", value: 350.8 },
          { label: "10:30", value: 351.2 },
          { label: "10:40", value: 351.0 },
        ],
      },
      {
        parameter: "non_uniformity",
        label: "불균일도 (non_uniformity)",
        unit: "%",
        current: 4.0,
        lotId: "L002",
        waferId: "W03",
        stepNo: 2,
        equipmentId: "DEP-ELLIP-01",
        lcl: null,
        ucl: 3.0,
        lsl: null,
        usl: 5.0,
        status: "WARNING",
        normalText: "5% 이하 (상한만, 주의 3%)",
        points: [
          { label: "10:00", value: 1.8 },
          { label: "10:10", value: 2.3 },
          { label: "10:20", value: 2.9 },
          { label: "10:30", value: 3.5 },
          { label: "10:40", value: 4.0 },
        ],
      },
    ],
    lotTableHeaders: {
      primary: "평균 두께",
      secondary: "불균일도 (상한만)",
      upstream: "앞 공정 참고",
    },
    lots: [
      {
        lotId: "L002",
        waferId: "W03",
        stepNo: 2,
        equipmentId: "DEP-ELLIP-01",
        upstreamRef: "식각 깊이 확인 완료",
        primaryMetric: "thickness",
        primaryValue: "100.0 nm",
        secondaryMetric: "non_uniformity",
        secondaryValue: "4.0%",
        limitNote: "주의(UCL 3% 초과)",
        outcome: "보류 검토",
        status: "WARNING",
      },
      {
        lotId: "L001",
        waferId: "W01",
        stepNo: 2,
        equipmentId: "DEP-ELLIP-01",
        upstreamRef: "식각 정상",
        primaryMetric: "thickness",
        primaryValue: "99.4 nm",
        secondaryMetric: "non_uniformity",
        secondaryValue: "1.9%",
        limitNote: "기준 이내",
        outcome: "양품",
        status: "NORMAL",
      },
    ],
    alerts: [
      {
        id: "d-1",
        lotId: "L002",
        waferId: "W03",
        stepNo: 2,
        equipmentId: "DEP-ELLIP-01",
        parameter: "non_uniformity",
        measured: "4.0%",
        normalRange: "주의 3% 이하 / 규격 5% 이하",
        phase: "검사 결과",
        defectType: "두께 편차 주의",
        status: "WARNING",
        priority: 3,
        notifyTo: "증착 담당자",
        immediateAction: "압력·가스 분포 및 히터 기록 점검",
        time: "10:39",
      },
    ],
    references: [
      {
        item: "SiO₂ PECVD 설정값 (350℃ · 1000 mTorr)",
        kind: "사전 신호",
        normalRange: "LCL/UCL·LSL/USL 가정값",
        sourceType: "혼합",
        detail: "Texas A&M 장비 자료(8쪽) 설정값 기반, 한계값은 C 담당 문서 가정값",
        url: "https://aggiefab.tamu.edu/wp-content/uploads/2020/04/Equipment-Spec-Oxford-PECVD-Plasmalab-80Plus.pdf#page=8",
      },
    ],
  },
  eds: {
    slug: "eds",
    code: "EDS",
    title: "7. EDS · 수율",
    summary: "웨이퍼 상태의 칩을 전기 검사해 양품과 불량을 가리는 공정 (D 담당 화면 초안)",
    reworkable: null,
    reworkBadge: "가짜 불량(접촉 저항) 먼저 확인",
    reworkDescription: "수율이 떨어지면 프로브 카드 오염 여부를 먼저 확인한 뒤 웨이퍼 맵 패턴과 앞 공정 알람을 대조해요.",
    kpis: {
      goodRate: "72.7%",
      goodRateNote: "웨이퍼 맵 예시 (Edge-Ring)",
      actionCountLabel: "접촉 저항",
      actionCountValue: "2.3 Ω",
      actionCountNote: "상한 2.0 Ω 초과 · 세정 권장",
      actionTone: "warn",
      activeLots: "1개",
      alertCount: "2건",
    },
    steps: [
      { order: "①", name: "ET & WBI", equipment: "프로버 · 테스터", note: "전기 특성·숨은 불량", state: "normal" },
      { order: "②", name: "Hot/Cold", equipment: "ATE", note: "고온·저온 판정", state: "normal" },
      { order: "③", name: "Repair/Final", equipment: "수선 설비", note: "수선 후 재검사", state: "warn" },
      { order: "④", name: "Inking", equipment: "데이터 기록", note: "불량 칩 구분", state: "warn" },
    ],
    gateHint: "수율(yield)은 하한만(ucl·usl=null), 접촉 저항(contact_resistance)은 상한만(lcl·lsl=null) 표시돼요.",
    parameters: [
      {
        parameter: "yield",
        label: "수율 (yield)",
        unit: "%",
        current: 94.2,
        lotId: "L002",
        waferId: "W03",
        stepNo: 7,
        equipmentId: "INSP-01",
        lcl: 95.0,
        ucl: null,
        lsl: 93.0,
        usl: null,
        status: "WARNING",
        normalText: "95% 이상 (하한만, 이상 93% 미만)",
        points: [
          { label: "10:00", value: 96.4 },
          { label: "10:10", value: 95.9 },
          { label: "10:20", value: 95.1 },
          { label: "10:30", value: 94.6 },
          { label: "10:40", value: 94.2 },
        ],
      },
      {
        parameter: "contact_resistance",
        label: "접촉 저항 (contact_resistance)",
        unit: "Ω",
        current: 2.3,
        lotId: "L002",
        waferId: "W03",
        stepNo: 7,
        equipmentId: "INSP-01",
        lcl: null,
        ucl: 2.0,
        lsl: null,
        usl: null,
        status: "WARNING",
        normalText: "2.0 Ω 이하 (상한만)",
        points: [
          { label: "10:00", value: 1.4 },
          { label: "10:10", value: 1.6 },
          { label: "10:20", value: 1.9 },
          { label: "10:30", value: 2.1 },
          { label: "10:40", value: 2.3 },
        ],
      },
    ],
    lotTableHeaders: {
      primary: "수율 (하한만)",
      secondary: "접촉 저항 (상한만)",
      upstream: "점검할 앞 공정(가설)",
    },
    lots: [
      {
        lotId: "L002",
        waferId: "W03",
        stepNo: 7,
        equipmentId: "INSP-01",
        upstreamRef: "Edge-Ring → 식각·증착 점검 후보",
        primaryMetric: "yield",
        primaryValue: "94.2%",
        secondaryMetric: "contact_resistance",
        secondaryValue: "2.3 Ω",
        limitNote: "주의 (세정 후 재검사)",
        outcome: "재검사 필요",
        status: "WARNING",
      },
    ],
    alerts: [
      {
        id: "eds-1",
        lotId: "L002",
        waferId: "W03",
        stepNo: 7,
        equipmentId: "INSP-01",
        parameter: "contact_resistance",
        measured: "2.3 Ω",
        normalRange: "2.0 Ω 이하",
        phase: "사전 신호",
        defectType: "접촉 불량 (가짜 불량 의심)",
        status: "WARNING",
        priority: 3,
        notifyTo: "EDS 담당자",
        immediateAction: "프로브 카드 세정 후 재검사",
        time: "10:40",
      },
      {
        id: "eds-2",
        lotId: "L002",
        waferId: "W03",
        stepNo: 7,
        equipmentId: "INSP-01",
        parameter: "yield",
        measured: "94.2%",
        normalRange: "95% 이상 (주의)",
        phase: "검사 결과",
        defectType: "Edge-Ring 패턴 관찰",
        status: "WARNING",
        priority: 2,
        notifyTo: "관리자 · 식각/증착 담당자",
        immediateAction: "앞 공정(식각·증착) 동일 Lot 알람 확인",
        time: "10:40",
      },
    ],
    references: [
      {
        item: "EDS 4단계 · WM-811K 맵 표기",
        kind: "결과",
        normalRange: "0 없음 / 1 정상 / 2 불량",
        sourceType: "문헌값",
        detail: "삼성반도체이야기(2018) 및 WM-811K 공개 데이터 논문 참고. 경보 기준(95%/93%/2Ω)은 가정값",
        url: "https://news.samsungsemiconductor.com/kr/?p=8103",
      },
    ],
    waferMap: {
      lotId: "L002",
      waferId: "W03",
      patternLabel: "Edge-Ring (예시)",
      grid: EDS_RING_MAP,
    },
  },
};
