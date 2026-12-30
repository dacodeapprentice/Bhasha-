import { useMemo, useRef, useState } from 'react';
import indiaMap from '@svg-maps/india';
import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { MessageSquare, Printer, Search, X } from 'lucide-react';
import southAsiaGeoRaw from '../data/southAsiaGeo.json';
import {
  INDIA_REGION_MAP,
  INDIA_REGIONS,
  LANGUAGES,
  LanguageId,
  ORIGIN_COUNTRY_MAP,
  RELIGIONS,
  ReligionId,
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
  kind: 'State' | 'Union Territory' | 'Neighboring Country';
  subtitleMeta: string;
  primaryLanguage: LanguageId;
  primaryLanguages: string;
  secondaryLanguages?: string;
  scriptNote: string;
  majorityReligion: ReligionId;
  religionHeading: string;
  religionsPracticed: string;
  contextNote: string;
}

const INDIA_MAP_DATA = indiaMap as SvgMapData;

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
  jk: [166, 72],
  ka: [170, 518],
  kl: [168, 616],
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

// Proximate spoken language labels placed cleanly inside major Indian language areas
// within @svg-maps/india local viewBox (0 0 612 696), offset away from religion dot markers.
const INDIA_LANGUAGE_LABELS: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
}> = [
  { id: 'jk', text: 'Kashmiri', x: 164, y: 98, size: 13.5 },
  { id: 'pb', text: 'Punjabi', x: 138, y: 170, size: 12 },
  { id: 'rj', text: 'Hindi', x: 112, y: 277, size: 13.5 },
  { id: 'up', text: 'Hindi', x: 266, y: 267, size: 13.5 },
  { id: 'mp', text: 'Hindi', x: 210, y: 339, size: 13.5 },
  { id: 'br', text: 'Hindi', x: 371, y: 299, size: 12.5 },
  { id: 'gj', text: 'Gujarati', x: 75, y: 338, size: 13 },
  { id: 'mh', text: 'Marathi', x: 172, y: 455, size: 13.5 },
  { id: 'ga', text: 'Konkani', x: 109, y: 516, size: 10.5, anchor: 'end' },
  { id: 'or', text: 'Odia', x: 344, y: 427, size: 13 },
  { id: 'wb', text: 'Bengali', x: 420, y: 365, size: 12 },
  { id: 'as', text: 'Assamese', x: 504, y: 252, size: 11 },
  { id: 'ar', text: 'Nyishi/Adi', x: 552, y: 207, size: 10 },
  { id: 'tg', text: 'Telugu', x: 237, y: 475, size: 11.5 },
  { id: 'ap', text: 'Telugu', x: 245, y: 532, size: 12.5 },
  { id: 'ka', text: 'Kannada', x: 168, y: 540, size: 12.5 },
  { id: 'tn', text: 'Tamil', x: 215, y: 628, size: 13 },
  { id: 'kl', text: 'Malayalam', x: 152, y: 635, size: 10.5, anchor: 'end' },
];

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
};

const NEIGHBOR_COUNTRIES = SHARED_ORIGIN_COUNTRIES.filter((c) => c.isoId !== '356');

const UNIFIED_LOCATIONS: UnifiedLocation[] = [
  ...INDIA_REGIONS.map<UnifiedLocation>((r) => ({
    key: `in:${r.id}`,
    source: 'india',
    id: r.id,
    name: r.name,
    hindiName: r.hindiName,
    kind: r.kind,
    subtitleMeta: `${r.kind} · Capital: ${r.capital}`,
    primaryLanguage: r.primaryLanguage,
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
    kind: 'Neighboring Country',
    subtitleMeta: 'Neighboring Country · Shared historic kingdom & origins',
    primaryLanguage: c.primaryLanguage,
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
];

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

export function SharedOriginsScheme() {
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoveredOnMap, setHoveredOnMap] = useState(false);
  const [hoveredLangId, setHoveredLangId] = useState<LanguageId | null>(null);
  const [selectedLangId, setSelectedLangId] = useState<LanguageId | null>(null);
  const [showHoverBubble, setShowHoverBubble] = useState(true);
  const [pointerPos, setPointerPos] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>('in:up'); // Default: Uttar Pradesh
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [directoryFilter, setDirectoryFilter] = useState<DirectoryFilter>('all');

  const activeKey = hoveredKey ?? selectedKey;
  const activeLocation = UNIFIED_LOCATION_MAP[activeKey] ?? UNIFIED_LOCATION_MAP['in:up'];
  const activeLangFilter = hoveredLangId ?? selectedLangId;
  const hoveredLocation =
    hoveredOnMap && hoveredKey ? UNIFIED_LOCATION_MAP[hoveredKey] ?? null : null;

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
      if (!q) return true;
      const langLabel = LANGUAGES[loc.primaryLanguage].label.toLowerCase();
      const relLabel = RELIGIONS[loc.majorityReligion].label.toLowerCase();
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.hindiName.includes(q) ||
        loc.subtitleMeta.toLowerCase().includes(q) ||
        loc.primaryLanguages.toLowerCase().includes(q) ||
        (loc.secondaryLanguages?.toLowerCase().includes(q) ?? false) ||
        loc.scriptNote.toLowerCase().includes(q) ||
        loc.religionsPracticed.toLowerCase().includes(q) ||
        langLabel.includes(q) ||
        relLabel.includes(q)
      );
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [directoryFilter, directoryQuery, selectedLangId]);

  const getLanguageColors = (languageId: LanguageId, isActive: boolean) => {
    const meta = LANGUAGES[languageId];
    return {
      fill: isActive ? meta.hoverHex : meta.fillHex,
      stroke: isActive ? '#0F172A' : meta.strokeHex,
    };
  };

  const activeLang = LANGUAGES[activeLocation.primaryLanguage];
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
              Each color marks the specific primary language spoken in that area—such as Hindi,
              Urdu, Gujarati, Marathi, Konkani, Bengali, Tamil, or Telugu—while the dot marks the
              religion practiced there. The surrounding countries are included because they once
              belonged to the same historic kingdoms and empires of the Indian subcontinent before
              1947.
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
            className="relative w-full"
            onMouseMove={(event) => {
              const rect = mapStageRef.current?.getBoundingClientRect();
              if (!rect) return;
              setPointerPos({
                x: event.clientX - rect.left,
                y: event.clientY - rect.top,
                width: rect.width,
                height: rect.height,
              });
            }}
            onMouseEnter={() => setHoveredOnMap(true)}
            onMouseLeave={() => {
              setHoveredOnMap(false);
              setHoveredKey(null);
              setPointerPos(null);
            }}
          >
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label="Unified interactive map showing all Indian states and union territories inside India's bold outline, together with neighboring countries that once belonged to the same historic kingdoms, color coded by specific spoken language and religion"
              className="block h-auto w-full select-none"
            >
              {/* Ocean backdrop */}
              <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#EFF6FF" />

              {/* Context non-target countries (muted background landmass) */}
              <g>
                {features
                  .filter((f) => f.properties?.role === 'context')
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

              {/* Neighboring shared-origin countries (softly faded until hovered/selected/matched) */}
              <g>
                {features
                  .filter(
                    (f) =>
                      f.properties?.role === 'target' && String(f.id) !== '356'
                  )
                  .map((feature: Feature<Geometry, GeoProps>) => {
                    const isoId = String(feature.id);
                    const country = ORIGIN_COUNTRY_MAP[isoId];
                    const d = pathGenerator(feature);
                    if (!d || !country) return null;

                    const key = `ct:${isoId}`;
                    const isActive = activeKey === key;
                    const matchesLang =
                      !activeLangFilter || country.primaryLanguage === activeLangFilter;
                    const isHighlighted =
                      isActive || (activeLangFilter !== null && matchesLang);
                    const { fill, stroke } = getLanguageColors(
                      country.primaryLanguage,
                      isActive
                    );

                    const fillOpacity = isHighlighted
                      ? 1
                      : activeLangFilter
                        ? 0.14
                        : 0.24;
                    const strokeOpacity = isHighlighted
                      ? 1
                      : activeLangFilter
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
                        aria-label={`${country.name} (Neighboring country): ${LANGUAGES[country.primaryLanguage].label}, ${RELIGIONS[country.majorityReligion].label} majority`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onFocus={() => setSelectedKey(key)}
                        onClick={() => setSelectedKey(key)}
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
                  {INDIA_MAP_DATA.locations.map((loc: SvgMapLocation) => (
                    <path
                      key={`outline-${loc.id}`}
                      d={loc.path}
                      fill="#0F172A"
                      stroke="#0F172A"
                      strokeWidth={ISLAND_UT_IDS.has(loc.id) ? 3.5 : 7}
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {/* Pass 2: Individual colored states and union territories */}
                <g>
                  {INDIA_MAP_DATA.locations.map((loc: SvgMapLocation) => {
                    const region = INDIA_REGION_MAP[loc.id];
                    if (!region) return null;
                    const key = `in:${loc.id}`;
                    const isActive = activeKey === key;
                    const matchesLang =
                      !activeLangFilter || region.primaryLanguage === activeLangFilter;
                    const { fill, stroke } = getLanguageColors(
                      region.primaryLanguage,
                      isActive
                    );

                    return (
                      <path
                        key={key}
                        d={loc.path}
                        fill={fill}
                        fillOpacity={matchesLang || isActive ? 1 : 0.25}
                        stroke={isActive ? '#0F172A' : stroke}
                        strokeOpacity={matchesLang || isActive ? 1 : 0.35}
                        strokeWidth={isActive ? 2.4 : 0.85}
                        strokeLinejoin="round"
                        tabIndex={0}
                        role="button"
                        aria-label={`${region.name} (${region.kind}): ${LANGUAGES[region.primaryLanguage].label}, ${region.religionLabel ?? `${RELIGIONS[region.majorityReligion].label} majority`}`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onFocus={() => setSelectedKey(key)}
                        onClick={() => setSelectedKey(key)}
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

                {/* Proximate spoken language labels placed inside each major language area */}
                <g className="pointer-events-none" aria-hidden="true">
                  {INDIA_LANGUAGE_LABELS.map((lbl) => {
                    const region = INDIA_REGION_MAP[lbl.id];
                    const dimmed =
                      activeLangFilter !== null &&
                      region?.primaryLanguage !== activeLangFilter;
                    return (
                      <text
                        key={`langlbl-${lbl.id}`}
                        x={lbl.x}
                        y={lbl.y}
                        textAnchor={lbl.anchor ?? 'middle'}
                        className="fill-slate-900 font-semibold"
                        fillOpacity={dimmed ? 0.25 : 0.88}
                        style={{
                          fontSize: `${lbl.size ?? 12}px`,
                          paintOrder: 'stroke',
                          stroke: 'rgba(255,255,255,0.78)',
                          strokeWidth: 3.2,
                          strokeLinejoin: 'round',
                        }}
                      >
                        {lbl.text}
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
                    const matchesLang =
                      !activeLangFilter || region.primaryLanguage === activeLangFilter;

                    return (
                      <g
                        key={`pin-${key}`}
                        transform={`translate(${x}, ${y})`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onClick={() => setSelectedKey(key)}
                        className="cursor-pointer"
                      >
                        {isTiny && <circle r="11" fill="transparent" />}
                        <circle
                          r={
                            isActive
                              ? isTiny
                                ? 6.5
                                : 7.5
                              : isTiny
                                ? 4.4
                                : 5.2
                          }
                          fill={RELIGIONS[region.majorityReligion].swatchHex}
                          fillOpacity={matchesLang || isActive ? 1 : 0.25}
                          stroke="#FFFFFF"
                          strokeWidth={isActive ? 2.8 : 1.9}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Active Indian state/UT crisp haloed label (hidden while hover bubble shows the same state) */}
                {activeLocation.source === 'india' &&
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
                  const matchesLang =
                    !activeLangFilter || country.primaryLanguage === activeLangFilter;
                  const isHighlighted =
                    isActive || (activeLangFilter !== null && matchesLang);
                  const offset = NEIGHBOR_LABEL_OFFSETS[country.isoId] ?? {
                    dx: 0,
                    dy: -11,
                    anchor: 'middle' as const,
                  };
                  const nodeColor = RELIGIONS[country.majorityReligion].swatchHex;
                  const langShort =
                    LANGUAGES[country.primaryLanguage].shortLabel ??
                    LANGUAGES[country.primaryLanguage].label;

                  return (
                    <g
                      key={`marker-${key}`}
                      transform={`translate(${x}, ${y})`}
                      onMouseEnter={() => setHoveredKey(key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={() => setSelectedKey(key)}
                      className="cursor-pointer"
                    >
                      <circle r="14" fill="transparent" />
                      <circle
                        r={isActive ? 6.2 : 4.6}
                        fill={nodeColor}
                        fillOpacity={isHighlighted ? 1 : activeLangFilter ? 0.2 : 0.45}
                        stroke="#FFFFFF"
                        strokeWidth={isActive ? 2.4 : 1.6}
                      />
                      <text
                        x={offset.dx}
                        y={offset.dy}
                        textAnchor={offset.anchor}
                        className={`pointer-events-none text-[10px] ${
                          isHighlighted
                            ? 'fill-slate-950 font-semibold'
                            : 'fill-slate-500 font-medium'
                        }`}
                        style={{
                          paintOrder: 'stroke',
                          stroke: 'rgba(255,255,255,0.92)',
                          strokeWidth: 3.5,
                          strokeLinejoin: 'round',
                        }}
                      >
                        <tspan x={offset.dx}>{country.name}</tspan>
                        <tspan
                          x={offset.dx}
                          dy="10.5"
                          className={`text-[8.8px] ${
                            isHighlighted ? 'fill-slate-800' : 'fill-slate-400'
                          }`}
                        >
                          {langShort}
                        </tspan>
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
                const bubbleRel = RELIGIONS[hoveredLocation.majorityReligion];

                return (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute z-20 w-[224px] rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md backdrop-blur-xs print:hidden"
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
                      <span className="font-devanagari shrink-0 text-[11px] font-medium text-teal-800">
                        {hoveredLocation.hindiName}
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
                          <span className="font-medium text-slate-900">
                            {bubbleLang.label}
                          </span>
                          {' · '}
                          {hoveredLocation.primaryLanguages}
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
                        onClick={() =>
                          setSelectedLangId((prev) => (prev === id ? null : id))
                        }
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
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  {activeLocation.name}
                </h4>
                <span className="font-devanagari shrink-0 text-lg font-medium text-teal-800">
                  {activeLocation.hindiName}
                </span>
              </div>

              <p className="mt-1 text-xs font-medium text-slate-500">
                {activeLocation.subtitleMeta}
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
              <p className="text-xs text-slate-500">
                <span className="font-medium text-slate-700">Script:</span>{' '}
                {activeLocation.scriptNote}
              </p>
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
            Tip: Click any language in the legend to highlight every area where it is spoken.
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
              placeholder="Filter location, language, religion..."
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
            No locations match &ldquo;{directoryQuery}&rdquo;{selectedLangId ? ` for ${LANGUAGES[selectedLangId].label}` : ''}.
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
              <th className="py-1.5 pr-3 font-semibold">Primary Language</th>
              <th className="py-1.5 pr-3 font-semibold">Languages</th>
              <th className="py-1.5 font-semibold">Religions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {UNIFIED_LOCATIONS.map((loc) => (
              <tr key={loc.key}>
                <td className="py-1 pr-3 font-medium text-slate-900">
                  {loc.name} ({loc.hindiName})
                </td>
                <td className="py-1 pr-3 text-slate-600">{loc.kind}</td>
                <td className="py-1 pr-3 text-slate-700">
                  {LANGUAGES[loc.primaryLanguage].label}
                </td>
                <td className="py-1 pr-3 text-slate-700">{loc.primaryLanguages}</td>
                <td className="py-1 text-slate-700">{loc.religionsPracticed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
