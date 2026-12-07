import { FormEvent, useState } from 'react';
import { ArrowUpRight, Loader2, MapPin, Navigation, Search } from 'lucide-react';
import { Locale, MAPS_PRESETS } from '../data/df16v2Data';

interface MapsGroundingPlace {
  title: string;
  uri: string;
  placeId?: string;
  reviewSnippets?: Array<{
    uri?: string;
    title?: string;
    reviewId?: string;
  }>;
}

interface MapsGroundingResponse {
  answer: string;
  places: MapsGroundingPlace[];
  model?: string;
}

interface MapsGroundingPanelProps {
  locale: Locale;
}

function renderSafeMarkdownBlocks(text: string) {
  const lines = text.split('\n');
  return lines.map((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      return <div key={idx} className="h-2" />;
    }
    const isBullet = line.startsWith('* ') || line.startsWith('- ');
    const clean = isBullet ? line.slice(2) : line.replace(/^#{1,4}\s*/, '');
    const parts = clean.split(/(\*\*[^*]+\*\*)/g);
    const renderedParts = parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={pIdx} className="font-semibold text-[#121212]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={pIdx}>{part}</span>;
    });

    if (isBullet) {
      return (
        <li key={idx} className="ml-4 list-disc text-sm text-[#333333] leading-relaxed">
          {renderedParts}
        </li>
      );
    }

    if (rawLine.trim().startsWith('#')) {
      return (
        <h4 key={idx} className="font-display text-base font-bold text-[#121212] pt-2">
          {renderedParts}
        </h4>
      );
    }

    return (
      <p key={idx} className="text-sm text-[#333333] leading-relaxed">
        {renderedParts}
      </p>
    );
  });
}

export function MapsGroundingPanel({ locale }: MapsGroundingPanelProps) {
  const [query, setQuery] = useState(MAPS_PRESETS[0].query);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MapsGroundingResponse | null>(null);

  const runSearch = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          ...(coords ? { latLng: coords } : {}),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error || 'Maps grounding request failed.');
      }
      setResult(payload as MapsGroundingResponse);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach Maps grounding.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus(
        locale === 'en' ? 'Geolocation is unavailable in this browser.' : '瀏覽器不支援定位功能。'
      );
      return;
    }
    setGeoStatus(locale === 'en' ? 'Reading coordinates...' : '讀取座標中...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
        };
        setCoords(next);
        setGeoStatus(`${next.latitude}, ${next.longitude}`);
      },
      () => {
        setGeoStatus(
          locale === 'en'
            ? 'Location access declined; querying global Maps index.'
            : '未取得定位權限，將以文字查詢地圖資料。'
        );
      },
      { timeout: 8000 }
    );
  };

  return (
    <section
      id="maps-grounding"
      aria-disabled="true"
      className="border-t border-[#121212]/12 pt-12 pb-8 space-y-6 opacity-45 grayscale-[35%] pointer-events-none select-none"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold">
            <span className="text-[#8B0000]">
              {locale === 'en'
                ? 'Neighborhood Real-Food Locator'
                : '社區真食物選品門市與冷鏈配送點'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#4A4A4A]">
              {locale === 'en' ? 'Temporarily Disabled' : '暫時停用・不能使用'}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121212]">
            {locale === 'en'
              ? 'Find Real-Food Shops & Cold-Chain Pickup Points'
              : '搜尋附近真食物選品店與冷鏈取貨點'}
          </h2>
          <p className="text-sm sm:text-base text-[#4A4A4A]">
            {locale === 'en'
              ? 'Neighborhood store lookup is currently paused and unavailable.'
              : '此門市及冷鏈取貨點搜尋功能目前暫時停用。'}
          </p>
        </div>

        <button
          type="button"
          disabled
          tabIndex={-1}
          onClick={handleUseLocation}
          className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2 text-xs font-medium rounded-lg border border-[#121212]/15 bg-white text-[#121212] hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 text-[#8B0000]" />
          <span>
            {coords
              ? locale === 'en'
                ? 'Location Linked'
                : '已連結座標'
              : locale === 'en'
              ? 'Use My Location'
              : '使用目前位置'}
          </span>
        </button>
      </div>

      {geoStatus && (
        <div className="text-xs font-mono text-[#4A4A4A] tabular-nums">
          {locale === 'en' ? 'Coordinates:' : '定位座標：'} {geoStatus}
        </div>
      )}

      {/* Preset Quick Queries */}
      <div className="flex flex-wrap items-center gap-2">
        {MAPS_PRESETS.map((preset) => (
          <button
            key={preset.query}
            type="button"
            disabled
            tabIndex={-1}
            onClick={() => {
              setQuery(preset.query);
              void runSearch(preset.query);
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#121212]/12 bg-white text-[#121212] transition-colors whitespace-nowrap shrink-0 cursor-not-allowed"
          >
            {preset.label[locale]}
          </button>
        ))}
      </div>

      {/* Query Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4A4A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            disabled
            tabIndex={-1}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === 'en'
                ? 'Search real-food stores, cold-chain depots, or transit routes...'
                : '輸入地區、門市或冷鏈配送點名稱查詢...'
            }
            className="w-full rounded-lg border border-[#121212]/20 bg-white pl-10 pr-4 py-2.5 text-sm text-[#121212] placeholder:text-[#4A4A4A]/70 cursor-not-allowed"
          />
        </div>
        <button
          type="submit"
          disabled
          tabIndex={-1}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B0000] px-5 py-2.5 text-sm font-medium text-white opacity-60 whitespace-nowrap shrink-0 cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{locale === 'en' ? 'Searching Maps...' : '查詢地圖中...'}</span>
            </>
          ) : (
            <>
              <MapPin className="w-4 h-4" />
              <span>{locale === 'en' ? 'Verify on Maps' : '地圖即時查核'}</span>
            </>
          )}
        </button>
      </form>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-[#8B0000]/30 bg-[#FEF2F2] p-4 text-sm text-[#8B0000]">
          {error}
        </div>
      )}

      {/* Results Display */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-xl border border-[#121212]/12 bg-white p-5 sm:p-6">
          <div className="lg:col-span-7 space-y-2">
            <div className="text-xs font-mono text-[#4A4A4A]">
              {locale === 'en' ? 'Store & Route Summary' : '門市與路線摘要'}
            </div>
            <div className="space-y-1.5">{renderSafeMarkdownBlocks(result.answer)}</div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#121212]/10 lg:pl-6 space-y-3">
            <div className="text-xs font-mono font-bold text-[#8B0000]">
              {locale === 'en'
                ? `Verified Google Maps Places (${result.places.length})`
                : `已驗證 Google Maps 地點 (${result.places.length})`}
            </div>

            {result.places.length === 0 ? (
              <p className="text-xs text-[#4A4A4A]">
                {locale === 'en'
                  ? 'No direct place pins returned for this phrasing. Try naming a specific district or shop.'
                  : '此查詢暫未回傳獨立地點標記，建議加上具體地區或店名再試。'}
              </p>
            ) : (
              <ul className="divide-y divide-[#121212]/10">
                {result.places.map((place) => (
                  <li key={place.uri} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <a
                      href={place.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#121212] underline decoration-[#8B0000]/40 hover:text-[#8B0000] transition-colors"
                    >
                      <span>{place.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </a>
                    {place.reviewSnippets && place.reviewSnippets.length > 0 && (
                      <div className="flex flex-wrap gap-3 text-xs text-[#4A4A4A]">
                        {place.reviewSnippets.map((snippet, sIdx) =>
                          snippet.uri ? (
                            <a
                              key={sIdx}
                              href={snippet.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-[#8B0000]"
                            >
                              {snippet.title || 'Maps Review'}
                            </a>
                          ) : null
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
