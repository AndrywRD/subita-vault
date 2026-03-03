export const EDITORIAL_SERIES = [
  { value: "bastidores", label: "Bastidores", description: "processo, rua, presenca" },
  { value: "curtas", label: "Curtas", description: "narrativas breves do cotidiano" },
  { value: "ensaios", label: "Ensaios", description: "tempo, observacao e pausa" },
  { value: "experimentos", label: "Experimentos", description: "forma livre, risco e tentativa" },
  { value: "processos", label: "Processos", description: "rascunhos vivos de criacao" }
] as const;

export type SeriesValue = (typeof EDITORIAL_SERIES)[number]["value"];

const SERIES_META_MAP: Record<
  SeriesValue,
  { label: string; description: string }
> = EDITORIAL_SERIES.reduce(
  (acc, item) => {
    acc[item.value] = { label: item.label, description: item.description };
    return acc;
  },
  {} as Record<SeriesValue, { label: string; description: string }>
);

export function normalizeSeriesValue(series: string | null | undefined): SeriesValue | null {
  if (!series) {
    return null;
  }
  const normalized = series.trim().toLowerCase() as SeriesValue;
  return normalized in SERIES_META_MAP ? normalized : null;
}

export function toSeriesLabel(series: string | null | undefined): string {
  const normalized = normalizeSeriesValue(series);
  if (normalized) {
    return SERIES_META_MAP[normalized].label;
  }
  if (!series) {
    return "Arquivo";
  }
  return series;
}

export function getSeriesDescription(series: string | null | undefined): string {
  const normalized = normalizeSeriesValue(series);
  if (normalized) {
    return SERIES_META_MAP[normalized].description;
  }
  return "registro continuo do arquivo";
}
