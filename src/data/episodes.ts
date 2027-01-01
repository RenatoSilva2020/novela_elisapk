import { Episode } from '../types';

export const VDKIX_BASE_URL = 'https://img.vdkix.com:9001';
export const SERIES_START_DATE = '2026-05-18';

// Dias sem exibição (além dos domingos): Copa do Mundo (24/06) e Debate 2º turno (23/10)
export const SKIPPED_DATES_LIST: readonly string[] = ['2026-06-24', '2026-10-23'];
const SKIPPED_DATES = new Set<string>(SKIPPED_DATES_LIST);

const MONTH_NAMES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export function formatDatePtBR(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${String(d).padStart(2, '0')} de ${MONTH_NAMES_PT[m - 1]} de ${y}`;
}

export function getTodayBrazilIso(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
      return formatted;
    }
  } catch {
    // Fallback para data local do navegador
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getVdkixMp4Url(rawDate: string): string {
  const compactDate = (rawDate || '').replace(/-/g, '');
  return `${VDKIX_BASE_URL}/?55${compactDate}&x`;
}

function buildBroadcastDatesUpTo(endIso: string): string[] {
  const dates: string[] = [];
  const cursor = new Date(`${SERIES_START_DATE}T12:00:00Z`);
  const limitIso = endIso < SERIES_START_DATE ? SERIES_START_DATE : endIso;

  while (true) {
    const iso = cursor.toISOString().split('T')[0];
    if (iso > limitIso) break;
    if (cursor.getUTCDay() !== 0 && !SKIPPED_DATES.has(iso)) {
      dates.push(iso);
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

/**
 * Ordena os capítulos estritamente por data, do mais recente para o mais antigo.
 * Em caso de datas iguais, desempata pelo número do capítulo (decrescente).
 */
export function sortEpisodesChronologically(episodes: Episode[]): Episode[] {
  return [...episodes].sort((a, b) => {
    const dateA = a.rawDate || '';
    const dateB = b.rawDate || '';
    if (dateA !== dateB) {
      return dateB.localeCompare(dateA);
    }
    return b.chapterNumber - a.chapterNumber;
  });
}

export function buildAutoEpisodes(endIso: string = getTodayBrazilIso()): Episode[] {
  const broadcastDates = buildBroadcastDatesUpTo(endIso);

  return sortEpisodesChronologically(
    broadcastDates.map((rawDate, index) => {
      const chapterNumber = index + 1;
      const airDate = formatDatePtBR(rawDate);
      const padded = String(chapterNumber).padStart(3, '0');

      return {
        id: `qac-${chapterNumber}`,
        chapterNumber,
        title: `Capítulo ${chapterNumber}`,
        airDate,
        rawDate,
        streamUrl: getVdkixMp4Url(rawDate),
        slug: `QAC-${padded}`,
        synopsis: `Quem Ama Cuida — Temporada 1, Episódio ${chapterNumber}. Exibição de ${airDate} (MP4 direto sem anúncios).`,
        isCustom: false
      };
    })
  );
}

/**
 * Mantém episódios personalizados salvos pelo usuário e adiciona automaticamente
 * quaisquer novos capítulos (segunda a sábado) publicados até a data de hoje.
 */
export function mergeWithAutoEpisodes(existingEpisodes: Episode[]): Episode[] {
  const existingIds = new Set(existingEpisodes.map((ep) => ep.id));
  const existingDates = new Set(
    existingEpisodes.filter((ep) => !ep.isCustom).map((ep) => ep.rawDate)
  );
  const autoEpisodes = buildAutoEpisodes();
  const missingAuto = autoEpisodes.filter(
    (ep) => !existingIds.has(ep.id) && !existingDates.has(ep.rawDate)
  );

  if (missingAuto.length === 0) {
    return sortEpisodesChronologically(existingEpisodes);
  }
  return sortEpisodesChronologically([...existingEpisodes, ...missingAuto]);
}

export const INITIAL_EPISODES: Episode[] = buildAutoEpisodes();

export const STORAGE_KEYS = {
  EPISODES: 'cinestream_episodes_v5',
  CURRENT_ID: 'cinestream_current_id_v4',
  WATCH_STATES: 'cinestream_watch_states_v1',
  SETTINGS: 'cinestream_settings_v1',
  THEME: 'cinestream_theme_settings_v5'
};

export const INITIAL_THEME_SETTINGS = {
  appTitle: 'Quem Ama Cuida',
  subTitle: 'MP4 direto atualizado automaticamente até hoje',
  accentColor: 'rose' as const,
  bgTone: 'slate' as const,
  showNotes: true,
  showServerDetails: true,
  autoPlayNext: true
};
