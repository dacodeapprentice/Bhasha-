import { type Dispatch, type SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import indiaMap from '@svg-maps/india';
import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { MessageSquare, Printer, RotateCcw, Search, X, ZoomIn, ZoomOut } from 'lucide-react';
import { JAMMU_KASHMIR_PATH, LADAKH_PATH } from '../data/jkLadakhPaths';
import southAsiaGeoRaw from '../data/southAsiaGeo.json';
import {
  INDIA_REGION_MAP,
  INDIA_REGIONS,
  LANGUAGES,
  LanguageId,
  ORIGIN_COUNTRY_MAP,
  RELIGIONS,
  ReligionId,
  SCRIPT_BASES,
  ScriptId,
  SHARED_ORIGIN_COUNTRIES,
} from '../data/sharedOrigins';

type DirectoryFilter = 'all' | 'State' | 'Union Territory' | 'Neighboring Country';

interface GeoProps {
  role: 'target' | 'context';
}

interface SvgMapLocation {
  id: string;
  name: string;
  path: string;
}

interface SvgMapData {
  label: string;
  viewBox: string;
  locations: SvgMapLocation[];
}

interface UnifiedLocation {
  key: string; // e.g. 'in:up' or 'ct:586'
  source: 'india' | 'neighbor';
  id: string; // region id or isoId
  name: string;
  hindiName: string;
  nativeName: string;
  kind: 'State' | 'Union Territory' | 'Neighboring Country';
  subtitleMeta: string;
  primaryLanguage: LanguageId;
  scriptBase: ScriptId;
  primaryLanguages: string;
  secondaryLanguages?: string;
  scriptNote: string;
  majorityReligion: ReligionId;
  religionHeading: string;
  religionsPracticed: string;
  contextNote: string;
}

const INDIA_MAP_DATA = indiaMap as SvgMapData;

// Replace @svg-maps/india's combined jk polygon with individualized J&K and Ladakh UTs
const INDIA_LOCATIONS: SvgMapLocation[] = INDIA_MAP_DATA.locations.flatMap((loc) =>
  loc.id === 'jk'
    ? [
        { id: 'jk', name: 'Jammu & Kashmir', path: JAMMU_KASHMIR_PATH },
        { id: 'la', name: 'Ladakh', path: LADAKH_PATH },
      ]
    : [loc]
);

// Shared South Asia map coordinate frame
const MAP_WIDTH = 680;
const MAP_HEIGHT = 550;

// Uniform similarity transform aligning @svg-maps/india (0..612, 0..696)
// directly onto d3-geo Mercator fitExtent([[28, 22], [652, 520]], targetGeo).
// Verified landmark error <= 1.2px across Gujarat, Arunachal, Kanyakumari, Sikkim, and J&K/Ladakh.
const INDIA_SVG_TRANSFORM = 'translate(201.64, 45.23) scale(0.6171)';

// Visual pin coordinates within @svg-maps/india local viewBox (0 0 612 696).
const INDIA_PIN_COORDS: Record<string, [number, number]> = {
  an: [518, 558],
  ap: [244, 512],
  ar: [548, 224],
  as: [506, 266],
  br: [368, 278],
  ch: [179, 160],
  ct: [294, 386],
  dd: [54, 391],
  dl: [186, 210],
  dn: [102, 405],
  ga: [122, 512],
  gj: [80, 355],
  hp: [190, 132],
  hr: [164, 194],
  jh: [364, 328],
  jk: [140, 88],
  ka: [170, 518],
  kl: [168, 616],
  la: [196, 62],
  ld: [96, 601],
  mh: [172, 434],
  ml: [484, 283],
  mn: [538, 302],
  mp: [212, 318],
  mz: [516, 338],
  nl: [546, 270],
  or: [344, 406],
  pb: [150, 152],
  py: [242, 586],
  rj: [122, 256],
  sk: [425, 235],
  tg: [236, 456],
  tn: [214, 606],
  tr: [493, 325],
  up: [262, 246],
  ut: [232, 175],
  wb: [414, 344],
};

// Progressive label positions for Indian states & UTs within @svg-maps/india viewBox (0 0 612 696).
// minZoom controls when labels appear so the overview stays crisp and zooming in reveals every detail.
const INDIA_DETAIL_LABELS: Array<{
  id: string;
  shortName: string;
  langText: string;
  x: number;
  y: number;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  minZoom: number;
}> = [
  // Overview tier (1.0x) — major language areas
  { id: 'jk', shortName: 'J&K', langText: 'Kashmiri', x: 132, y: 102, size: 10.5, minZoom: 1 },
  { id: 'la', shortName: 'Ladakh', langText: 'Ladakhi', x: 196, y: 48, size: 11.5, minZoom: 1 },
  { id: 'pb', shortName: 'Punjab', langText: 'Punjabi', x: 138, y: 170, size: 12, minZoom: 1 },
  { id: 'rj', shortName: 'Rajasthan', langText: 'Hindi', x: 112, y: 277, size: 13.5, minZoom: 1 },
  { id: 'up', shortName: 'Uttar Pradesh', langText: 'Hindi', x: 266, y: 267, size: 13.5, minZoom: 1 },
  { id: 'mp', shortName: 'Madhya Pradesh', langText: 'Hindi', x: 210, y: 339, size: 13.5, minZoom: 1 },
  { id: 'br', shortName: 'Bihar', langText: 'Hindi', x: 371, y: 299, size: 12.5, minZoom: 1 },
  { id: 'gj', shortName: 'Gujarat', langText: 'Gujarati', x: 75, y: 338, size: 13, minZoom: 1 },
  { id: 'mh', shortName: 'Maharashtra', langText: 'Marathi', x: 172, y: 455, size: 13.5, minZoom: 1 },
  { id: 'ga', shortName: 'Goa', langText: 'Konkani', x: 109, y: 516, size: 10.5, anchor: 'end', minZoom: 1 },
  { id: 'or', shortName: 'Odisha', langText: 'Odia', x: 344, y: 427, size: 13, minZoom: 1 },
  { id: 'wb', shortName: 'West Bengal', langText: 'Bengali', x: 420, y: 365, size: 12, minZoom: 1 },
  { id: 'as', shortName: 'Assam', langText: 'Assamese', x: 504, y: 252, size: 11, minZoom: 1 },
  { id: 'ar', shortName: 'Arunachal Pradesh', langText: 'Nyishi/Adi', x: 552, y: 207, size: 10, minZoom: 1 },
  { id: 'tg', shortName: 'Telangana', langText: 'Telugu', x: 237, y: 475, size: 11.5, minZoom: 1 },
  { id: 'ap', shortName: 'Andhra Pradesh', langText: 'Telugu', x: 245, y: 532, size: 12.5, minZoom: 1 },
  { id: 'ka', shortName: 'Karnataka', langText: 'Kannada', x: 168, y: 540, size: 12.5, minZoom: 1 },
  { id: 'tn', shortName: 'Tamil Nadu', langText: 'Tamil', x: 215, y: 628, size: 13, minZoom: 1 },
  { id: 'kl', shortName: 'Kerala', langText: 'Malayalam', x: 152, y: 635, size: 10.5, anchor: 'end', minZoom: 1 },

  // Regional tier (1.55x+) — smaller states & UTs appear cleanly as you zoom in
  { id: 'hp', shortName: 'Himachal', langText: 'Hindi', x: 194, y: 120, size: 10.5, minZoom: 1.55 },
  { id: 'hr', shortName: 'Haryana', langText: 'Hindi', x: 160, y: 210, size: 9.8, minZoom: 1.55 },
  { id: 'ut', shortName: 'Uttarakhand', langText: 'Hindi', x: 240, y: 162, size: 9.8, minZoom: 1.55 },
  { id: 'jh', shortName: 'Jharkhand', langText: 'Hindi', x: 363, y: 344, size: 10.5, minZoom: 1.55 },
  { id: 'ct', shortName: 'Chhattisgarh', langText: 'Hindi', x: 295, y: 405, size: 10.5, minZoom: 1.55 },
  { id: 'sk', shortName: 'Sikkim', langText: 'Nepali', x: 425, y: 222, size: 9.2, minZoom: 1.55 },
  { id: 'ml', shortName: 'Meghalaya', langText: 'Khasi', x: 484, y: 296, size: 8.8, minZoom: 1.55 },
  { id: 'nl', shortName: 'Nagaland', langText: 'Naga', x: 562, y: 271, size: 8.8, anchor: 'start', minZoom: 1.55 },
  { id: 'mn', shortName: 'Manipur', langText: 'Meitei', x: 554, y: 304, size: 8.8, anchor: 'start', minZoom: 1.55 },
  { id: 'mz', shortName: 'Mizoram', langText: 'Mizo', x: 528, y: 350, size: 8.8, minZoom: 1.55 },
  { id: 'tr', shortName: 'Tripura', langText: 'Bengali', x: 484, y: 339, size: 8.5, anchor: 'end', minZoom: 1.55 },
  { id: 'dl', shortName: 'Delhi', langText: 'Hindi', x: 198, y: 207, size: 8.8, anchor: 'start', minZoom: 1.55 },
  { id: 'ch', shortName: 'Chandigarh', langText: 'Hindi', x: 191, y: 156, size: 8.2, anchor: 'start', minZoom: 1.85 },
  { id: 'py', shortName: 'Puducherry', langText: 'Tamil', x: 254, y: 589, size: 8.5, anchor: 'start', minZoom: 1.55 },
  { id: 'dn', shortName: 'Dadra & NH', langText: 'Gujarati', x: 114, y: 407, size: 8.0, anchor: 'start', minZoom: 1.95 },
  { id: 'dd', shortName: 'Daman & Diu', langText: 'Gujarati', x: 46, y: 386, size: 8.0, anchor: 'end', minZoom: 1.95 },
  { id: 'ld', shortName: 'Lakshadweep', langText: 'Malayalam', x: 84, y: 604, size: 8.5, anchor: 'end', minZoom: 1.55 },
  { id: 'an', shortName: 'Andaman & Nicobar', langText: 'Hindi', x: 530, y: 562, size: 8.5, anchor: 'start', minZoom: 1.55 },
];

const MIN_ZOOM = 1;
const MAX_ZOOM = 8;
const REGIONAL_ZOOM_THRESHOLD = 1.55;
const CLOSEUP_ZOOM_THRESHOLD = 2.25;

export interface MapViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SharedOriginsViewState {
  selectedKey: string;
  selectedLangId: LanguageId | null;
  selectedScriptId: ScriptId | null;
  showHoverBubble: boolean;
  directoryQuery: string;
  directoryFilter: DirectoryFilter;
  viewBox: MapViewBox;
}

export const DEFAULT_SHARED_ORIGINS_STATE: SharedOriginsViewState = {
  selectedKey: 'in:up',
  selectedLangId: null,
  selectedScriptId: null,
  showHoverBubble: true,
  directoryQuery: '',
  directoryFilter: 'all',
  viewBox: {
    x: 0,
    y: 0,
    w: MAP_WIDTH,
    h: MAP_HEIGHT,
  },
};

export interface SharedOriginsSchemeProps {
  state?: SharedOriginsViewState;
  onStateChange?: Dispatch<SetStateAction<SharedOriginsViewState>>;
}

const clampViewBox = (next: MapViewBox): MapViewBox => {
  const w = Math.max(MAP_WIDTH / MAX_ZOOM, Math.min(MAP_WIDTH / MIN_ZOOM, next.w));
  const h = (w / MAP_WIDTH) * MAP_HEIGHT;
  const x = Math.max(0, Math.min(MAP_WIDTH - w, next.x));
  const y = Math.max(0, Math.min(MAP_HEIGHT - h, next.y));
  return { x, y, w, h };
};

const getShortReligionStat = (text: string, fallback: string): string => {
  const first = text.split(',')[0]?.trim() ?? '';
  if (!first || first.includes(':')) {
    return fallback;
  }
  return first;
};

// Tiny regions/islands get slightly smaller pins and larger invisible hit targets
const TINY_INDIA_IDS = new Set(['ch', 'dl', 'dn', 'dd', 'ga', 'py', 'ld', 'an', 'sk']);
const ISLAND_UT_IDS = new Set(['an', 'ld']);

// Neighboring country label offsets relative to projected coordinates
const NEIGHBOR_LABEL_OFFSETS: Record<string, { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }> = {
  '004': { dx: -8, dy: -12, anchor: 'middle' }, // Afghanistan
  '586': { dx: -12, dy: 2, anchor: 'end' }, // Pakistan
  '524': { dx: 0, dy: -11, anchor: 'middle' }, // Nepal
  '064': { dx: 6, dy: -12, anchor: 'start' }, // Bhutan
  '050': { dx: -2, dy: 38, anchor: 'middle' }, // Bangladesh
  '144': { dx: 12, dy: 2, anchor: 'start' }, // Sri Lanka
  '462': { dx: -12, dy: 2, anchor: 'end' }, // Maldives
  '104': { dx: 10, dy: 2, anchor: 'start' }, // Myanmar
};

const NEIGHBOR_COUNTRIES = SHARED_ORIGIN_COUNTRIES.filter((c) => c.isoId !== '356');
const NEIGHBOR_ISO_SET = new Set(NEIGHBOR_COUNTRIES.map((c) => c.isoId));

// Quiet geographical labels for surrounding regions outside India's shared-origin history
const CONTEXT_COUNTRY_LABELS: Array<{
  id: string;
  name: string;
  x: number;
  y: number;
  size: number;
  anchor?: 'start' | 'middle' | 'end';
}> = [
  { id: '156', name: 'China', x: 492, y: 92, size: 12.5 },
  { id: '364', name: 'Iran', x: 52, y: 134, size: 10.5 },
  { id: '795', name: 'Turkmenistan', x: 92, y: 26, size: 7.8 },
  { id: '860', name: 'Uzbekistan', x: 164, y: 15, size: 7.8 },
  { id: '762', name: 'Tajikistan', x: 238, y: 20, size: 7.8 },
  { id: '512', name: 'Oman', x: 44, y: 286, size: 8.8 },
  { id: '764', name: 'Thailand', x: 628, y: 368, size: 8.6 },
  { id: '418', name: 'Laos', x: 650, y: 315, size: 7.6 },
];

const UNIFIED_LOCATIONS: UnifiedLocation[] = [
  ...INDIA_REGIONS.map<UnifiedLocation>((r) => ({
    key: `in:${r.id}`,
    source: 'india',
    id: r.id,
    name: r.name,
    hindiName: r.hindiName,
    nativeName: r.nativeName,
    kind: r.kind,
    subtitleMeta: `${r.kind} · Capital: ${r.capital}`,
    primaryLanguage: r.primaryLanguage,
    scriptBase: r.scriptBase,
    primaryLanguages: r.primaryLanguages,
    secondaryLanguages: r.secondaryLanguages,
    scriptNote: r.scriptNote,
    majorityReligion: r.majorityReligion,
    religionHeading: r.religionLabel ?? `${RELIGIONS[r.majorityReligion].label} majority`,
    religionsPracticed: r.religionsPracticed,
    contextNote: r.contextNote,
  })),
  ...NEIGHBOR_COUNTRIES.map<UnifiedLocation>((c) => ({
    key: `ct:${c.isoId}`,
    source: 'neighbor',
    id: c.isoId,
    name: c.name,
    hindiName: c.hindiName,
    nativeName: c.nativeName,
    kind: 'Neighboring Country',
    subtitleMeta: 'Neighboring Country · Shared historic kingdom & origins',
    primaryLanguage: c.primaryLanguage,
    scriptBase: c.scriptBase,
    primaryLanguages: c.primaryLanguages,
    secondaryLanguages: c.secondaryLanguages,
    scriptNote: c.scriptNote,
    majorityReligion: c.majorityReligion,
    religionHeading: `${RELIGIONS[c.majorityReligion].label} majority`,
    religionsPracticed: c.religionsPracticed,
    contextNote: c.sharedOrigin,
  })),
];

const UNIFIED_LOCATION_MAP = Object.fromEntries(
  UNIFIED_LOCATIONS.map((loc) => [loc.key, loc])
) as Record<string, UnifiedLocation>;

// Ordered legend items: Hindi & major shared languages first for effortless scanning
const LEGEND_LANGUAGE_ORDER: LanguageId[] = [
  'hindi',
  'urdu',
  'gujarati',
  'marathi',
  'konkani',
  'punjabi',
  'kashmiri',
  'ladakhi',
  'bengali',
  'assamese',
  'odia',
  'nepali',
  'telugu',
  'tamil',
  'kannada',
  'malayalam',
  'meitei',
  'khasi',
  'mizo',
  'nagamese',
  'nyishi-adi',
  'sinhala',
  'dhivehi',
  'dzongkha',
  'dari-pashto',
  'burmese',
];

const LEGEND_SCRIPT_ORDER: ScriptId[] = [
  'devanagari',
  'gujarati',
  'gurmukhi',
  'bengali',
  'odia',
  'perso-arabic',
  'telugu',
  'tamil',
  'kannada',
  'malayalam',
  'sinhala',
  'thaana',
  'tibetan',
  'meitei-mayek',
  'myanmar',
  'latin',
];

const isRtlScript = (scriptId: ScriptId) =>
  scriptId === 'perso-arabic' || scriptId === 'thaana';

const getIndiaLabelPlacement = (
  id: string,
  x: number,
  y: number
): { x: number; y: number; anchor: 'start' | 'middle' | 'end' } => {
  if (id === 'an') return { x: x - 11, y: y - 8, anchor: 'end' };
  if (id === 'ld') return { x: x + 12, y: y + 4, anchor: 'start' };
  if (id === 'dd') return { x: x + 12, y: y - 10, anchor: 'start' };
  if (id === 'dn') return { x: x + 12, y: y + 5, anchor: 'start' };
  if (id === 'ch') return { x: x + 12, y: y - 10, anchor: 'start' };
  if (id === 'dl') return { x: x + 12, y: y + 4, anchor: 'start' };
  if (id === 'py') return { x: x + 12, y: y + 4, anchor: 'start' };
  if (id === 'ar') return { x: x - 8, y: y - 13, anchor: 'end' };
  const anchor: 'start' | 'middle' | 'end' = x < 120 ? 'start' : x > 470 ? 'end' : 'middle';
  return { x, y: y - 12, anchor };
};

export function SharedOriginsScheme({
  state,
  onStateChange,
}: SharedOriginsSchemeProps = {}) {
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startView: MapViewBox;
    moved: boolean;
  } | null>(null);
  const pinchStateRef = useRef<{
    startDist: number;
    startMidSvgX: number;
    startMidSvgY: number;
    startView: MapViewBox;
  } | null>(null);
  const viewBoxRef = useRef<MapViewBox>(DEFAULT_SHARED_ORIGINS_STATE.viewBox);
  const suppressClickRef = useRef(false);

  const [internalState, setInternalState] = useState<SharedOriginsViewState>(
    DEFAULT_SHARED_ORIGINS_STATE
  );
  const viewState = state ?? internalState;
  const setViewState = onStateChange ?? setInternalState;

  const {
    selectedKey,
    selectedLangId,
    selectedScriptId,
    showHoverBubble,
    directoryQuery,
    directoryFilter,
    viewBox,
  } = viewState;

  const setSelectedKey = useCallback(
    (value: SetStateAction<string>) =>
      setViewState((prev) => ({
        ...prev,
        selectedKey: typeof value === 'function' ? value(prev.selectedKey) : value,
      })),
    [setViewState]
  );
  const setSelectedLangId = useCallback(
    (value: SetStateAction<LanguageId | null>) =>
      setViewState((prev) => ({
        ...prev,
        selectedLangId: typeof value === 'function' ? value(prev.selectedLangId) : value,
      })),
    [setViewState]
  );
  const setSelectedScriptId = useCallback(
    (value: SetStateAction<ScriptId | null>) =>
      setViewState((prev) => ({
        ...prev,
        selectedScriptId:
          typeof value === 'function' ? value(prev.selectedScriptId) : value,
      })),
    [setViewState]
  );
  const setShowHoverBubble = useCallback(
    (value: SetStateAction<boolean>) =>
      setViewState((prev) => ({
        ...prev,
        showHoverBubble:
          typeof value === 'function' ? value(prev.showHoverBubble) : value,
      })),
    [setViewState]
  );
  const setDirectoryQuery = useCallback(
    (value: SetStateAction<string>) =>
      setViewState((prev) => ({
        ...prev,
        directoryQuery:
          typeof value === 'function' ? value(prev.directoryQuery) : value,
      })),
    [setViewState]
  );
  const setDirectoryFilter = useCallback(
    (value: SetStateAction<DirectoryFilter>) =>
      setViewState((prev) => ({
        ...prev,
        directoryFilter:
          typeof value === 'function' ? value(prev.directoryFilter) : value,
      })),
    [setViewState]
  );
  const setViewBox = useCallback(
    (value: SetStateAction<MapViewBox>) =>
      setViewState((prev) => ({
        ...prev,
        viewBox: typeof value === 'function' ? value(prev.viewBox) : value,
      })),
    [setViewState]
  );

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoveredOnMap, setHoveredOnMap] = useState(false);
  const [hoveredLangId, setHoveredLangId] = useState<LanguageId | null>(null);
  const [hoveredScriptId, setHoveredScriptId] = useState<ScriptId | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pointerPos, setPointerPos] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const zoom = MAP_WIDTH / viewBox.w;
  viewBoxRef.current = viewBox;
  const isRegionalZoom = zoom >= REGIONAL_ZOOM_THRESHOLD;
  const isCloseupZoom = zoom >= CLOSEUP_ZOOM_THRESHOLD;
  // Scale down text/pins gently while zooming in so close-ups stay crisp instead of giant
  const invScale = 1 / Math.pow(zoom, 0.52);

  const activeKey = hoveredKey ?? selectedKey;
  const activeLocation = UNIFIED_LOCATION_MAP[activeKey] ?? UNIFIED_LOCATION_MAP['in:up'];
  const activeLangFilter = hoveredLangId ?? selectedLangId;
  const activeScriptFilter = hoveredScriptId ?? selectedScriptId;
  const hasActiveLegendFilter = activeLangFilter !== null || activeScriptFilter !== null;
  const matchesLegendFilter = (langId: LanguageId, scriptId: ScriptId) =>
    (!activeLangFilter || langId === activeLangFilter) &&
    (!activeScriptFilter || scriptId === activeScriptFilter);

  const hoveredLocation =
    !isDragging && hoveredOnMap && hoveredKey
      ? UNIFIED_LOCATION_MAP[hoveredKey] ?? null
      : null;

  const zoomAround = useCallback((factor: number, fx = 0.5, fy = 0.5) => {
    setViewBox((prev) => {
      const minW = MAP_WIDTH / MAX_ZOOM;
      const maxW = MAP_WIDTH / MIN_ZOOM;
      const nextW = Math.max(minW, Math.min(maxW, prev.w / factor));

      // Already at min or max zoom — leave the viewport completely untouched
      if (Math.abs(nextW - prev.w) < 0.001) {
        return prev;
      }

      const nextH = (nextW / MAP_WIDTH) * MAP_HEIGHT;
      const svgX = prev.x + fx * prev.w;
      const svgY = prev.y + fy * prev.h;
      return clampViewBox({
        x: svgX - fx * nextW,
        y: svgY - fy * nextH,
        w: nextW,
        h: nextH,
      });
    });
  }, []);

  const resetZoom = useCallback(() => {
    setViewBox({ x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT });
  }, []);

  // Non-passive wheel & two-finger touch pinch listeners so desktop scroll and mobile pinch zoom right at the focal point
  useEffect(() => {
    const el = mapStageRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const fx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const fy = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      const zoomFactor = event.deltaY < 0 ? 1.22 : 1 / 1.22;
      zoomAround(zoomFactor, fx, fy);
    };

    const getTouchMetrics = (touches: TouchList, rect: DOMRect) => {
      const t1 = touches[0];
      const t2 = touches[1];
      const dx = t2.clientX - t1.clientX;
      const dy = t2.clientY - t1.clientY;
      const dist = Math.hypot(dx, dy);
      const midFx = Math.max(
        0,
        Math.min(1, ((t1.clientX + t2.clientX) / 2 - rect.left) / rect.width)
      );
      const midFy = Math.max(
        0,
        Math.min(1, ((t1.clientY + t2.clientY) / 2 - rect.top) / rect.height)
      );
      return { dist, midFx, midFy };
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Cancel any in-progress single-finger drag before pinching
      dragStateRef.current = null;
      setIsDragging(false);
      suppressClickRef.current = true;
      event.preventDefault();

      const { dist, midFx, midFy } = getTouchMetrics(event.touches, rect);
      if (dist < 10) return;
      const current = viewBoxRef.current;
      pinchStateRef.current = {
        startDist: dist,
        startMidSvgX: current.x + midFx * current.w,
        startMidSvgY: current.y + midFy * current.h,
        startView: current,
      };
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !pinchStateRef.current) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      event.preventDefault();
      const { dist, midFx, midFy } = getTouchMetrics(event.touches, rect);
      if (dist < 10) return;

      const pinch = pinchStateRef.current;
      const scale = dist / pinch.startDist;
      const minW = MAP_WIDTH / MAX_ZOOM;
      const maxW = MAP_WIDTH / MIN_ZOOM;
      const nextW = Math.max(minW, Math.min(maxW, pinch.startView.w / scale));
      const nextH = (nextW / MAP_WIDTH) * MAP_HEIGHT;

      setViewBox(
        clampViewBox({
          x: pinch.startMidSvgX - midFx * nextW,
          y: pinch.startMidSvgY - midFy * nextH,
          w: nextW,
          h: nextH,
        })
      );
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (event.touches.length < 2) {
        pinchStateRef.current = null;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd);
    el.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [setViewBox, zoomAround]);

  const handleSelectFromMap = (key: string) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setSelectedKey(key);
  };

  const { features, pathGenerator, projection } = useMemo(() => {
    const fc = southAsiaGeoRaw as unknown as FeatureCollection<Geometry, GeoProps>;
    const targetFeatures = fc.features.filter((f) => f.properties?.role === 'target');
    const targetCollection: FeatureCollection<Geometry, GeoProps> = {
      type: 'FeatureCollection',
      features: targetFeatures,
    };

    const proj = geoMercator().fitExtent(
      [
        [28, 22],
        [MAP_WIDTH - 28, MAP_HEIGHT - 30],
      ],
      targetCollection
    );

    const pathGen = geoPath(proj);
    return { features: fc.features, pathGenerator: pathGen, projection: proj };
  }, []);

  const filteredLocations = useMemo(() => {
    const q = directoryQuery.trim().toLowerCase();
    return UNIFIED_LOCATIONS.filter((loc) => {
      if (directoryFilter !== 'all' && loc.kind !== directoryFilter) {
        return false;
      }
      if (selectedLangId && loc.primaryLanguage !== selectedLangId) {
        return false;
      }
      if (selectedScriptId && loc.scriptBase !== selectedScriptId) {
        return false;
      }
      if (!q) return true;
      const langLabel = LANGUAGES[loc.primaryLanguage].label.toLowerCase();
      const scriptLabel = SCRIPT_BASES[loc.scriptBase].label.toLowerCase();
      const relLabel = RELIGIONS[loc.majorityReligion].label.toLowerCase();
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.nativeName.toLowerCase().includes(q) ||
        loc.hindiName.includes(q) ||
        loc.subtitleMeta.toLowerCase().includes(q) ||
        loc.primaryLanguages.toLowerCase().includes(q) ||
        (loc.secondaryLanguages?.toLowerCase().includes(q) ?? false) ||
        loc.scriptNote.toLowerCase().includes(q) ||
        loc.religionsPracticed.toLowerCase().includes(q) ||
        langLabel.includes(q) ||
        scriptLabel.includes(q) ||
        relLabel.includes(q)
      );
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [directoryFilter, directoryQuery, selectedLangId, selectedScriptId]);

  const getLanguageColors = (languageId: LanguageId, isActive: boolean) => {
    const meta = LANGUAGES[languageId];
    return {
      fill: isActive ? meta.hoverHex : meta.fillHex,
      stroke: isActive ? '#0F172A' : meta.strokeHex,
    };
  };

  const activeLang = LANGUAGES[activeLocation.primaryLanguage];
  const activeScript = SCRIPT_BASES[activeLocation.scriptBase];
  const activeRel = RELIGIONS[activeLocation.majorityReligion];

  const stateCount = INDIA_REGIONS.filter((r) => r.kind === 'State').length;
  const utCount = INDIA_REGIONS.filter((r) => r.kind === 'Union Territory').length;
  const neighborCount = NEIGHBOR_COUNTRIES.length;

  return (
    <figure
      aria-labelledby="shared-origins-title"
      className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 print:border-slate-300"
    >
      {/* Scheme Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-teal-800">
              Interactive Scheme · Printable Study Sheet
            </p>
            <h3
              id="shared-origins-title"
              className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              India &amp; Shared-Origin Neighbors
            </h3>
            <p className="mt-1.5 max-w-[66ch] text-sm leading-relaxed text-slate-600">
              Each color marks the specific language spoken in that area—paired with the writing
              script/base it uses (for example, <strong>Konkani · Devanagari</strong> or{' '}
              <strong>Urdu · Perso-Arabic</strong>)—while the dot marks the religion practiced
              there. Surrounding countries are included because they once belonged to the same
              historic kingdoms and empires of the Indian subcontinent before 1947.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
            <button
              type="button"
              onClick={() => setShowHoverBubble((prev) => !prev)}
              aria-pressed={showHoverBubble}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                showHoverBubble
                  ? 'border-teal-700 bg-teal-50 text-teal-900 hover:bg-teal-100/70'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hover bubble</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Scheme</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Layout: Unified Map Stage + Live Inspector Panel */}
      <div className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Unified Map Stage */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-sky-50/40 lg:col-span-7">
          <div
            ref={mapStageRef}
            className={`relative w-full ${
              zoom > 1.02
                ? isDragging
                  ? 'touch-none cursor-grabbing'
                  : 'touch-none cursor-grab'
                : 'touch-pan-y cursor-default'
            }`}
            onPointerDown={(event) => {
              if (pinchStateRef.current) return;
              if (event.button !== 0 || zoom <= 1.02) return;
              suppressClickRef.current = false;
              dragStateRef.current = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                startView: viewBox,
                moved: false,
              };
            }}
            onPointerMove={(event) => {
              const rect = mapStageRef.current?.getBoundingClientRect();
              if (rect) {
                setPointerPos({
                  x: event.clientX - rect.left,
                  y: event.clientY - rect.top,
                  width: rect.width,
                  height: rect.height,
                });
              }

              if (pinchStateRef.current) return;
              const drag = dragStateRef.current;
              if (!drag || drag.pointerId !== event.pointerId || !rect) return;
              const dx = event.clientX - drag.startX;
              const dy = event.clientY - drag.startY;
              if (!drag.moved && Math.hypot(dx, dy) > 5) {
                drag.moved = true;
                setIsDragging(true);
                event.currentTarget.setPointerCapture?.(event.pointerId);
              }
              if (drag.moved) {
                const svgDx = (dx / rect.width) * drag.startView.w;
                const svgDy = (dy / rect.height) * drag.startView.h;
                setViewBox(
                  clampViewBox({
                    x: drag.startView.x - svgDx,
                    y: drag.startView.y - svgDy,
                    w: drag.startView.w,
                    h: drag.startView.h,
                  })
                );
              }
            }}
            onPointerUp={(event) => {
              const drag = dragStateRef.current;
              if (drag && drag.pointerId === event.pointerId) {
                if (drag.moved) {
                  suppressClickRef.current = true;
                }
                dragStateRef.current = null;
                setIsDragging(false);
              }
            }}
            onPointerCancel={() => {
              dragStateRef.current = null;
              setIsDragging(false);
            }}
            onDoubleClick={(event) => {
              const rect = mapStageRef.current?.getBoundingClientRect();
              if (!rect) return;
              const fx = (event.clientX - rect.left) / rect.width;
              const fy = (event.clientY - rect.top) / rect.height;
              if (zoom >= MAX_ZOOM - 0.1) {
                resetZoom();
              } else {
                zoomAround(1.6, fx, fy);
              }
            }}
            onMouseEnter={() => setHoveredOnMap(true)}
            onMouseLeave={() => {
              setHoveredOnMap(false);
              setHoveredKey(null);
              setPointerPos(null);
            }}
          >
            {/* Compact zoom controls inside top-right corner */}
            <div className="pointer-events-auto absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-lg border border-slate-200 bg-white/95 p-1 shadow-xs backdrop-blur-xs print:hidden">
              <button
                type="button"
                onClick={() => zoomAround(1 / 1.35)}
                disabled={zoom <= MIN_ZOOM + 0.01}
                aria-label="Zoom out"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                aria-label="Reset map zoom"
                className="min-w-[42px] rounded px-1.5 py-1 text-[11px] font-medium tabular-nums text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                {zoom.toFixed(1)}×
              </button>
              <button
                type="button"
                onClick={() => zoomAround(1.35)}
                disabled={zoom >= MAX_ZOOM - 0.01}
                aria-label="Zoom in"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {zoom > 1.03 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Reset view"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border-l border-slate-200 pl-1 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Subtle progressive zoom detail status hint */}
            <div className="pointer-events-none absolute bottom-2 left-2.5 z-10 rounded bg-white/88 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 backdrop-blur-xs print:hidden">
              {isCloseupZoom
                ? 'Close-up: language & religion details · Drag to pan'
                : isRegionalZoom
                  ? 'Regional view: all states & UTs labeled · Zoom closer for more'
                  : 'Scroll or pinch on map to zoom in for state & language details'}
            </div>

            <svg
              viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
              role="img"
              aria-label="Zoomable interactive map showing all Indian states and union territories inside India's bold outline, together with neighboring countries sharing historic origins, color coded by specific spoken language and religion"
              className="block h-auto w-full select-none"
            >
              {/* Ocean backdrop */}
              <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#EFF6FF" />

              {/* Context non-target countries (muted background landmass) */}
              <g>
                {features
                  .filter((f) => {
                    const id = String(f.id);
                    return id !== '356' && !NEIGHBOR_ISO_SET.has(id);
                  })
                  .map((feature: Feature<Geometry, GeoProps>) => {
                    const d = pathGenerator(feature);
                    if (!d) return null;
                    return (
                      <path
                        key={String(feature.id)}
                        d={d}
                        fill="#F1F5F9"
                        stroke="#CBD5E1"
                        strokeWidth={0.8}
                      />
                    );
                  })}
              </g>

              {/* Muted geographical labels for uncolored surrounding regions */}
              <g className="pointer-events-none select-none" aria-hidden="true">
                {CONTEXT_COUNTRY_LABELS.map((ctx) => (
                  <text
                    key={`ctx-lbl-${ctx.id}`}
                    x={ctx.x}
                    y={ctx.y}
                    textAnchor={ctx.anchor ?? 'middle'}
                    className="fill-slate-400 font-medium uppercase"
                    style={{
                      fontSize: `${ctx.size * invScale}px`,
                      letterSpacing: '0.08em',
                      paintOrder: 'stroke',
                      stroke: 'rgba(241,245,249,0.88)',
                      strokeWidth: `${2.5 * invScale}px`,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {ctx.name}
                  </text>
                ))}
              </g>

              {/* Neighboring shared-origin countries (softly faded until hovered/selected/matched) */}
              <g>
                {features
                  .filter((f) => NEIGHBOR_ISO_SET.has(String(f.id)))
                  .map((feature: Feature<Geometry, GeoProps>) => {
                    const isoId = String(feature.id);
                    const country = ORIGIN_COUNTRY_MAP[isoId];
                    const d = pathGenerator(feature);
                    if (!d || !country) return null;

                    const key = `ct:${isoId}`;
                    const isActive = activeKey === key;
                    const matchesFilter = matchesLegendFilter(
                      country.primaryLanguage,
                      country.scriptBase
                    );
                    const isHighlighted =
                      isActive || (hasActiveLegendFilter && matchesFilter);
                    const { fill, stroke } = getLanguageColors(
                      country.primaryLanguage,
                      isActive
                    );

                    const fillOpacity = isHighlighted
                      ? 1
                      : hasActiveLegendFilter
                        ? 0.14
                        : 0.24;
                    const strokeOpacity = isHighlighted
                      ? 1
                      : hasActiveLegendFilter
                        ? 0.2
                        : 0.35;

                    return (
                      <path
                        key={key}
                        d={d}
                        fill={fill}
                        fillOpacity={fillOpacity}
                        stroke={isActive ? '#0F172A' : stroke}
                        strokeOpacity={strokeOpacity}
                        strokeWidth={isActive ? 2.2 : 1}
                        strokeLinejoin="round"
                        tabIndex={0}
                        role="button"
                        aria-label={`${country.name} (Neighboring country): ${LANGUAGES[country.primaryLanguage].label} (${SCRIPT_BASES[country.scriptBase].label}), ${RELIGIONS[country.majorityReligion].label} majority`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onFocus={() => setSelectedKey(key)}
                        onClick={() => handleSelectFromMap(key)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelectedKey(key);
                          }
                        }}
                        className="cursor-pointer transition-[fill,stroke,fill-opacity,stroke-opacity] duration-150 focus:outline-none"
                      />
                    );
                  })}
              </g>

              {/* Ocean labels */}
              <text
                x="116"
                y="348"
                className="pointer-events-none fill-slate-400 text-[11px] font-medium"
              >
                Arabian Sea
              </text>
              <text
                x="418"
                y="374"
                className="pointer-events-none fill-slate-400 text-[11px] font-medium"
              >
                Bay of Bengal
              </text>

              {/* Aligned India group: bold outer border pass + all 36 interactive states & UTs */}
              <g transform={INDIA_SVG_TRANSFORM}>
                {/* Pass 1: Big crisp outer outline around all of India */}
                <g pointerEvents="none" aria-hidden="true">
                  {INDIA_LOCATIONS.map((loc: SvgMapLocation) => (
                    <path
                      key={`outline-${loc.id}`}
                      d={loc.path}
                      fill="#0F172A"
                      stroke="#0F172A"
                      strokeWidth={(ISLAND_UT_IDS.has(loc.id) ? 3.5 : 7) * invScale}
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {/* Pass 2: Individual colored states and union territories */}
                <g>
                  {INDIA_LOCATIONS.map((loc: SvgMapLocation) => {
                    const region = INDIA_REGION_MAP[loc.id];
                    if (!region) return null;
                    const key = `in:${loc.id}`;
                    const isActive = activeKey === key;
                    const matchesFilter = matchesLegendFilter(
                      region.primaryLanguage,
                      region.scriptBase
                    );
                    const { fill, stroke } = getLanguageColors(
                      region.primaryLanguage,
                      isActive
                    );

                    return (
                      <path
                        key={key}
                        d={loc.path}
                        fill={fill}
                        fillOpacity={matchesFilter || isActive ? 1 : 0.25}
                        stroke={isActive ? '#0F172A' : stroke}
                        strokeOpacity={matchesFilter || isActive ? 1 : 0.35}
                        strokeWidth={(isActive ? 2.4 : 0.85) * invScale}
                        strokeLinejoin="round"
                        tabIndex={0}
                        role="button"
                        aria-label={`${region.name} (${region.kind}): ${LANGUAGES[region.primaryLanguage].label} (${SCRIPT_BASES[region.scriptBase].label}), ${region.religionLabel ?? `${RELIGIONS[region.majorityReligion].label} majority`}`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onFocus={() => setSelectedKey(key)}
                        onClick={() => handleSelectFromMap(key)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelectedKey(key);
                          }
                        }}
                        className="cursor-pointer transition-[fill,stroke,fill-opacity,stroke-opacity] duration-150 focus:outline-none"
                      />
                    );
                  })}
                </g>

                {/* Progressive spoken language & script/base labels based on zoom level */}
                <g className="pointer-events-none" aria-hidden="true">
                  {INDIA_DETAIL_LABELS.filter((lbl) => zoom >= lbl.minZoom).map((lbl) => {
                    const region = INDIA_REGION_MAP[lbl.id];
                    if (!region) return null;
                    const dimmed =
                      hasActiveLegendFilter &&
                      !matchesLegendFilter(region.primaryLanguage, region.scriptBase);
                    const scriptMeta = SCRIPT_BASES[region.scriptBase];
                    const baseSize = (lbl.size ?? 11.5) * invScale;
                    const relStat = getShortReligionStat(
                      region.religionsPracticed,
                      region.religionLabel ?? RELIGIONS[region.majorityReligion].label
                    );
                    const rhombusStyle = {
                      fill: scriptMeta.swatchHex,
                      fontSize: `${baseSize * 0.88}px`,
                    };

                    return (
                      <text
                        key={`langlbl-${lbl.id}`}
                        x={lbl.x}
                        y={lbl.y}
                        textAnchor={lbl.anchor ?? 'middle'}
                        className="fill-slate-900 font-semibold"
                        fillOpacity={dimmed ? 0.25 : 0.92}
                        style={{
                          fontSize: `${baseSize}px`,
                          paintOrder: 'stroke',
                          stroke: 'rgba(255,255,255,0.86)',
                          strokeWidth: `${3.0 * invScale}px`,
                          strokeLinejoin: 'round',
                        }}
                      >
                        {isRegionalZoom ? (
                          <>
                            <tspan
                              x={lbl.x}
                              className="fill-slate-950 font-semibold font-native"
                            >
                              {region.nativeName !== lbl.shortName &&
                              region.nativeName !== region.name
                                ? `${lbl.shortName} · ${region.nativeName}`
                                : lbl.shortName}
                            </tspan>
                            <tspan
                              x={lbl.x}
                              dy={`${baseSize * 1.15}px`}
                              className="fill-slate-800 font-medium"
                              style={{ fontSize: `${baseSize * 0.84}px` }}
                            >
                              {lbl.langText} ·{' '}
                              <tspan aria-hidden="true" style={rhombusStyle}>
                                ◆
                              </tspan>{' '}
                              {scriptMeta.shortLabel}
                            </tspan>
                            {isCloseupZoom && (
                              <tspan
                                x={lbl.x}
                                dy={`${baseSize * 1.05}px`}
                                className="fill-slate-700 font-normal"
                                style={{ fontSize: `${baseSize * 0.76}px` }}
                              >
                                {relStat}
                              </tspan>
                            )}
                          </>
                        ) : lbl.id === 'ga' ? (
                          <>
                            Konkani ·{' '}
                            <tspan
                              aria-hidden="true"
                              style={{
                                fill: scriptMeta.swatchHex,
                                fontSize: `${baseSize * 0.92}px`,
                              }}
                            >
                              ◆
                            </tspan>{' '}
                            Devanagari
                          </>
                        ) : (
                          lbl.langText
                        )}
                      </text>
                    );
                  })}
                </g>

                {/* State/UT religion dot markers + wide hit targets for tiny UTs */}
                <g>
                  {INDIA_REGIONS.map((region) => {
                    const coords = INDIA_PIN_COORDS[region.id];
                    if (!coords) return null;
                    const [x, y] = coords;
                    const key = `in:${region.id}`;
                    const isActive = activeKey === key;
                    const isTiny = TINY_INDIA_IDS.has(region.id);
                    const matchesFilter = matchesLegendFilter(
                      region.primaryLanguage,
                      region.scriptBase
                    );

                    return (
                      <g
                        key={`pin-${key}`}
                        transform={`translate(${x}, ${y})`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onClick={() => handleSelectFromMap(key)}
                        className="cursor-pointer"
                      >
                        {isTiny && <circle r={11 * invScale} fill="transparent" />}
                        <circle
                          r={
                            (isActive
                              ? isTiny
                                ? 6.5
                                : 7.5
                              : isTiny
                                ? 4.4
                                : 5.2) * invScale
                          }
                          fill={RELIGIONS[region.majorityReligion].swatchHex}
                          fillOpacity={matchesFilter || isActive ? 1 : 0.25}
                          stroke="#FFFFFF"
                          strokeWidth={(isActive ? 2.8 : 1.9) * invScale}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Active Indian state/UT crisp haloed label (hidden in regional zoom or while hover bubble shows the same state) */}
                {activeLocation.source === 'india' &&
                  !isRegionalZoom &&
                  !(showHoverBubble && hoveredLocation && hoveredLocation.key === activeLocation.key) &&
                  INDIA_PIN_COORDS[activeLocation.id] &&
                  (() => {
                    const [px, py] = INDIA_PIN_COORDS[activeLocation.id];
                    const placement = getIndiaLabelPlacement(activeLocation.id, px, py);
                    return (
                      <text
                        x={placement.x}
                        y={placement.y}
                        textAnchor={placement.anchor}
                        className="pointer-events-none fill-slate-950 font-semibold"
                        style={{
                          fontSize: '18px',
                          paintOrder: 'stroke',
                          stroke: 'rgba(255,255,255,0.96)',
                          strokeWidth: 6,
                          strokeLinejoin: 'round',
                        }}
                      >
                        {activeLocation.name}
                      </text>
                    );
                  })()}
              </g>

              {/* Neighboring shared-origin country pins + name & specific language labels */}
              <g>
                {NEIGHBOR_COUNTRIES.map((country) => {
                  const projected = projection(country.coordinates);
                  if (!projected) return null;
                  const [x, y] = projected;
                  const key = `ct:${country.isoId}`;
                  const isActive = activeKey === key;
                  const matchesFilter = matchesLegendFilter(
                    country.primaryLanguage,
                    country.scriptBase
                  );
                  const isHighlighted =
                    isActive || (hasActiveLegendFilter && matchesFilter);
                  const offset = NEIGHBOR_LABEL_OFFSETS[country.isoId] ?? {
                    dx: 0,
                    dy: -11,
                    anchor: 'middle' as const,
                  };
                  const nodeColor = RELIGIONS[country.majorityReligion].swatchHex;
                  const langShort =
                    LANGUAGES[country.primaryLanguage].shortLabel ??
                    LANGUAGES[country.primaryLanguage].label;
                  const relStat = getShortReligionStat(
                    country.religionsPracticed,
                    RELIGIONS[country.majorityReligion].label
                  );
                  const baseCountryFont = 10 * invScale;

                  return (
                    <g
                      key={`marker-${key}`}
                      transform={`translate(${x}, ${y})`}
                      onMouseEnter={() => setHoveredKey(key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={() => handleSelectFromMap(key)}
                      className="cursor-pointer"
                    >
                      <circle r={14 * invScale} fill="transparent" />
                      <circle
                        r={(isActive ? 6.2 : 4.6) * invScale}
                        fill={nodeColor}
                        fillOpacity={
                          isHighlighted ? 1 : hasActiveLegendFilter ? 0.2 : 0.45
                        }
                        stroke="#FFFFFF"
                        strokeWidth={(isActive ? 2.4 : 1.6) * invScale}
                      />
                      <text
                        x={offset.dx * invScale}
                        y={offset.dy * invScale}
                        textAnchor={offset.anchor}
                        className={`pointer-events-none ${
                          isHighlighted
                            ? 'fill-slate-950 font-semibold'
                            : 'fill-slate-500 font-medium'
                        }`}
                        style={{
                          fontSize: `${baseCountryFont}px`,
                          paintOrder: 'stroke',
                          stroke: 'rgba(255,255,255,0.92)',
                          strokeWidth: `${3.5 * invScale}px`,
                          strokeLinejoin: 'round',
                        }}
                      >
                        <tspan x={offset.dx * invScale} className="font-native">
                          {isRegionalZoom && country.nativeName !== country.name
                            ? `${country.name} · ${country.nativeName}`
                            : country.name}
                        </tspan>
                        <tspan
                          x={offset.dx * invScale}
                          dy={`${baseCountryFont * 1.08}px`}
                          className={
                            isHighlighted ? 'fill-slate-800' : 'fill-slate-400'
                          }
                          style={{ fontSize: `${baseCountryFont * 0.86}px` }}
                        >
                          {isRegionalZoom ? (
                            <>
                              {langShort} ·{' '}
                              <tspan
                                aria-hidden="true"
                                style={{
                                  fill: SCRIPT_BASES[country.scriptBase].swatchHex,
                                  fillOpacity: isHighlighted ? 1 : 0.55,
                                  fontSize: `${baseCountryFont * 0.88}px`,
                                }}
                              >
                                ◆
                              </tspan>{' '}
                              {SCRIPT_BASES[country.scriptBase].shortLabel}
                            </>
                          ) : (
                            langShort
                          )}
                        </tspan>
                        {isCloseupZoom && (
                          <tspan
                            x={offset.dx * invScale}
                            dy={`${baseCountryFont * 1.0}px`}
                            className={
                              isHighlighted
                                ? 'fill-slate-700 font-normal'
                                : 'fill-slate-400 font-normal'
                            }
                            style={{ fontSize: `${baseCountryFont * 0.78}px` }}
                          >
                            {relStat}
                          </tspan>
                        )}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Optional mouse-following quick summary bubble */}
            {showHoverBubble &&
              hoveredLocation &&
              pointerPos &&
              (() => {
                const flipLeft = pointerPos.x > pointerPos.width - 245;
                const flipUp = pointerPos.y > pointerPos.height - 135;
                const bubbleLang = LANGUAGES[hoveredLocation.primaryLanguage];
                const bubbleScript = SCRIPT_BASES[hoveredLocation.scriptBase];
                const bubbleRel = RELIGIONS[hoveredLocation.majorityReligion];

                return (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute z-20 w-[236px] rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md backdrop-blur-xs print:hidden"
                    style={{
                      left: `${flipLeft ? pointerPos.x - 14 : pointerPos.x + 14}px`,
                      top: `${flipUp ? pointerPos.y - 14 : pointerPos.y + 14}px`,
                      transform: `translate(${flipLeft ? '-100%' : '0'}, ${flipUp ? '-100%' : '0'})`,
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {hoveredLocation.name}
                      </p>
                      <span
                        dir={isRtlScript(hoveredLocation.scriptBase) ? 'rtl' : 'ltr'}
                        className="font-native shrink-0 text-[11px] font-medium text-teal-800"
                      >
                        {hoveredLocation.nativeName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-slate-500">
                      {hoveredLocation.kind}
                    </p>

                    <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2 text-[11px] text-slate-700">
                      <div className="flex items-start gap-1.5">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-[2px] border"
                          style={{
                            backgroundColor: bubbleLang.fillHex,
                            borderColor: bubbleLang.strokeHex,
                          }}
                        />
                        <p className="line-clamp-2 leading-snug">
                          <span className="font-semibold text-slate-900">
                            {bubbleLang.label}
                          </span>
                          {' · '}
                          <span
                            aria-hidden="true"
                            className="mr-1 inline-block h-2 w-2 -translate-y-[1px] rotate-45 rounded-[1px]"
                            style={{ backgroundColor: bubbleScript.swatchHex }}
                          />
                          <span className={`font-medium ${bubbleScript.textClass}`}>
                            {bubbleScript.shortLabel}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: bubbleRel.swatchHex }}
                        />
                        <p className="truncate leading-snug">
                          {hoveredLocation.religionHeading}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>

          {/* Complete Specific Language & Religion Legend Bar */}
          <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-3.5">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-500">
                  Primary spoken language (map fill · hover or click to highlight)
                </p>
                {selectedLangId && (
                  <button
                    type="button"
                    onClick={() => setSelectedLangId(null)}
                    className="text-[11px] font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700 print:hidden"
                  >
                    Show all languages
                  </button>
                )}
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-3 md:grid-cols-4">
                {LEGEND_LANGUAGE_ORDER.map((id) => {
                  const meta = LANGUAGES[id];
                  const isSelected = selectedLangId === id;
                  const isDimmed =
                    activeLangFilter !== null && activeLangFilter !== id;

                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredLangId(id)}
                        onMouseLeave={() => setHoveredLangId(null)}
                        onClick={() => {
                          setSelectedScriptId(null);
                          setSelectedLangId((prev) => (prev === id ? null : id));
                        }}
                        aria-pressed={isSelected}
                        className={`flex w-full items-center gap-1.5 rounded px-1 py-0.5 text-left text-[11px] transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-teal-700 ${
                          isSelected
                            ? 'bg-slate-900 font-medium text-white'
                            : isDimmed
                              ? 'text-slate-400 hover:text-slate-700'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px] border"
                          style={{
                            backgroundColor: meta.fillHex,
                            borderColor: meta.strokeHex,
                          }}
                        />
                        <span className="truncate">{meta.shortLabel ?? meta.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-500">
                  Writing script / base (hover or click to highlight shared roots — e.g. Devanagari)
                </p>
                {selectedScriptId && (
                  <button
                    type="button"
                    onClick={() => setSelectedScriptId(null)}
                    className="text-[11px] font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700 print:hidden"
                  >
                    Show all scripts
                  </button>
                )}
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 sm:grid-cols-3 md:grid-cols-4">
                {LEGEND_SCRIPT_ORDER.map((id) => {
                  const meta = SCRIPT_BASES[id];
                  const isSelected = selectedScriptId === id;
                  const isDimmed =
                    activeScriptFilter !== null && activeScriptFilter !== id;

                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredScriptId(id)}
                        onMouseLeave={() => setHoveredScriptId(null)}
                        onClick={() => {
                          setSelectedLangId(null);
                          setSelectedScriptId((prev) => (prev === id ? null : id));
                        }}
                        aria-pressed={isSelected}
                        className={`flex w-full items-center gap-1.5 rounded px-1 py-0.5 text-left text-[11px] transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-teal-700 ${
                          isSelected
                            ? 'bg-slate-900 font-medium text-white'
                            : isDimmed
                              ? 'text-slate-400 hover:text-slate-700'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rotate-45 rounded-[1px]"
                          style={{ backgroundColor: meta.swatchHex }}
                        />
                        <span className="truncate">{meta.shortLabel}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-2.5">
              <p className="text-[11px] font-semibold text-slate-500">
                Practiced religion (dot marker)
              </p>
              <ul className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1">
                {(Object.keys(RELIGIONS) as ReligionId[]).map((id) => {
                  const meta = RELIGIONS[id];
                  return (
                    <li
                      key={id}
                      className="flex items-center gap-1.5 text-xs text-slate-700"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: meta.swatchHex }}
                      />
                      <span>{meta.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-0.5 w-4 rounded-full bg-slate-900"
                />
                <span>Bold outline: modern Republic of India (28 states &amp; 8 UTs)</span>
              </span>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-4 rounded-[2px] border border-slate-300 bg-slate-100"
                />
                <span>Uncolored: surrounding regions outside this shared history</span>
              </span>
            </div>
          </div>
        </div>

        {/* Live Inspector Detail Panel */}
        <div className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-5">
            <div className="border-b border-slate-200 pb-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h4 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  {activeLocation.name}
                </h4>
                <span
                  dir={isRtlScript(activeLocation.scriptBase) ? 'rtl' : 'ltr'}
                  className="font-native shrink-0 text-lg font-medium text-teal-800"
                >
                  {activeLocation.nativeName}
                </span>
              </div>

              <p className="mt-1 text-xs font-medium text-slate-500">
                {activeLocation.subtitleMeta}
                {activeLocation.nativeName !== activeLocation.hindiName && (
                  <>
                    {' · '}
                    <span className="font-devanagari text-slate-600">
                      Hindi: {activeLocation.hindiName}
                    </span>
                  </>
                )}
              </p>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {activeLocation.contextNote}
              </p>
            </div>

            {/* Languages Block */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-900">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-[3px] border"
                  style={{
                    backgroundColor: activeLang.fillHex,
                    borderColor: activeLang.strokeHex,
                  }}
                />
                <span>Languages spoken</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className={activeLang.textClass}>{activeLang.label}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {activeLocation.primaryLanguages}
              </p>
              {activeLocation.secondaryLanguages && (
                <p className="text-xs leading-relaxed text-slate-600">
                  {activeLocation.secondaryLanguages}
                </p>
              )}

              <div className="mt-2 rounded-lg bg-white/80 p-2.5 border border-slate-200/80 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-slate-900">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rotate-45 rounded-[1px]"
                    style={{ backgroundColor: activeScript.swatchHex }}
                  />
                  <span>Writing script / base</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className={activeScript.textClass}>{activeScript.label}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  {activeLocation.scriptNote}
                </p>
              </div>
            </div>

            {/* Religions Block */}
            <div className="space-y-1.5 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-900">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: activeRel.swatchHex }}
                />
                <span>Religions practiced</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className={activeRel.textClass}>{activeLocation.religionHeading}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {activeLocation.religionsPracticed}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500 print:hidden">
            Tip: Click any language or writing script in the legend to highlight every area that shares it.
          </p>
        </div>
      </div>

      {/* Unified Filterable Directory (all 43 locations) */}
      <div className="mt-6 border-t border-slate-200 pt-5 print:hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: `All (${UNIFIED_LOCATIONS.length})` },
                { id: 'State', label: `States (${stateCount})` },
                { id: 'Union Territory', label: `UTs (${utCount})` },
                { id: 'Neighboring Country', label: `Neighbors (${neighborCount})` },
              ] as const
            ).map((item) => {
              const isSelected = directoryFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDirectoryFilter(item.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-[280px]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={directoryQuery}
              onChange={(e) => setDirectoryQuery(e.target.value)}
              placeholder="Filter location, language, script, religion..."
              aria-label="Filter Indian states, union territories, and neighboring countries"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {directoryQuery && (
              <button
                type="button"
                onClick={() => setDirectoryQuery('')}
                aria-label="Clear filter"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {filteredLocations.length > 0 ? (
          <div className="mt-3 max-h-[308px] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredLocations.map((loc) => {
                const isActive = activeKey === loc.key;
                const langMeta = LANGUAGES[loc.primaryLanguage];
                const relMeta = RELIGIONS[loc.majorityReligion];

                return (
                  <button
                    key={loc.key}
                    type="button"
                    onMouseEnter={() => setHoveredKey(loc.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => setSelectedKey(loc.key)}
                    aria-pressed={isActive}
                    className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      isActive
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px] border"
                        style={{
                          backgroundColor: langMeta.fillHex,
                          borderColor: langMeta.strokeHex,
                        }}
                      />
                      <span className="truncate font-medium">{loc.name}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: relMeta.swatchHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
            No locations match
            {directoryQuery ? ` \u201C${directoryQuery}\u201D` : ''}
            {selectedLangId ? ` for ${LANGUAGES[selectedLangId].label}` : ''}
            {selectedScriptId ? ` in ${SCRIPT_BASES[selectedScriptId].label} script` : ''}.
          </p>
        )}
      </div>

      {/* Print-only Complete Unified Reference Table */}
      <div className="mt-6 hidden border-t border-slate-200 pt-4 print:block">
        <table className="w-full border-collapse text-left text-[11px]">
          <thead>
            <tr className="border-b border-slate-300 text-slate-600">
              <th className="py-1.5 pr-3 font-semibold">Location</th>
              <th className="py-1.5 pr-3 font-semibold">Type</th>
              <th className="py-1.5 pr-3 font-semibold">Spoken Language</th>
              <th className="py-1.5 pr-3 font-semibold">Script / Base</th>
              <th className="py-1.5 font-semibold">Religions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {UNIFIED_LOCATIONS.map((loc) => (
              <tr key={loc.key}>
                <td className="py-1 pr-3 font-medium text-slate-900">
                  {loc.name}
                  {loc.nativeName !== loc.name && (
                    <>
                      {' '}
                      <span
                        dir={isRtlScript(loc.scriptBase) ? 'rtl' : 'ltr'}
                        className="font-native font-normal text-slate-700"
                      >
                        ({loc.nativeName})
                      </span>
                    </>
                  )}
                </td>
                <td className="py-1 pr-3 text-slate-600">{loc.kind}</td>
                <td className="py-1 pr-3 text-slate-700">
                  {LANGUAGES[loc.primaryLanguage].label}
                </td>
                <td className="py-1 pr-3 text-slate-700">
                  {SCRIPT_BASES[loc.scriptBase].label}
                </td>
                <td className="py-1 text-slate-700">{loc.religionsPracticed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
