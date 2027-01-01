import { Episode, ThemeSettings, AccentColor, BgTone } from '../types';
import { SERIES_START_DATE, SKIPPED_DATES_LIST } from '../data/episodes';

const ACCENT_COLORS_CSS: Record<AccentColor, { primary: string; hover: string; light: string; border: string }> = {
  rose: {
    primary: '#e11d48',
    hover: '#f43f5e',
    light: 'rgba(225, 29, 72, 0.15)',
    border: 'rgba(225, 29, 72, 0.4)'
  },
  amber: {
    primary: '#d97706',
    hover: '#f59e0b',
    light: 'rgba(217, 119, 6, 0.15)',
    border: 'rgba(217, 119, 6, 0.4)'
  },
  emerald: {
    primary: '#059669',
    hover: '#10b981',
    light: 'rgba(5, 150, 105, 0.15)',
    border: 'rgba(5, 150, 105, 0.4)'
  },
  blue: {
    primary: '#2563eb',
    hover: '#3b82f6',
    light: 'rgba(37, 99, 235, 0.15)',
    border: 'rgba(37, 99, 235, 0.4)'
  },
  purple: {
    primary: '#9333ea',
    hover: '#a855f7',
    light: 'rgba(147, 51, 234, 0.15)',
    border: 'rgba(147, 51, 234, 0.4)'
  },
  cyan: {
    primary: '#0891b2',
    hover: '#06b6d4',
    light: 'rgba(8, 145, 178, 0.15)',
    border: 'rgba(8, 145, 178, 0.4)'
  }
};

const BG_TONES_CSS: Record<BgTone, { body: string; surface: string; border: string; input: string }> = {
  slate: {
    body: '#0b0f17',
    surface: '#111726',
    border: '#1e293b',
    input: '#070a10'
  },
  black: {
    body: '#050505',
    surface: '#0f0f11',
    border: '#222226',
    input: '#000000'
  },
  navy: {
    body: '#070c18',
    surface: '#0d1527',
    border: '#1a2744',
    input: '#04070e'
  }
};

export function generateStandaloneHtml(episodes: Episode[], settings: ThemeSettings): string {
  const accent = ACCENT_COLORS_CSS[settings.accentColor] || ACCENT_COLORS_CSS.rose;
  const bg = BG_TONES_CSS[settings.bgTone] || BG_TONES_CSS.slate;
  const sortedEpisodes = [...episodes].sort((a, b) => {
    const dateA = a.rawDate || '';
    const dateB = b.rawDate || '';
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return b.chapterNumber - a.chapterNumber;
  });
  const episodesJson = JSON.stringify(sortedEpisodes).replace(/<\//g, '<\\/');
  const initialEp = sortedEpisodes[0];
  const initialSrc = initialEp ? escapeHtml(initialEp.streamUrl) : 'about:blank';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="${bg.body}">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="${escapeHtml(settings.appTitle)}">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b0f17'/%3E%3Ccircle cx='32' cy='32' r='21' fill='${encodeURIComponent(accent.primary)}'/%3E%3Cpath d='M26 22l16 10-16 10z' fill='white'/%3E%3C/svg%3E">
  <title>${escapeHtml(settings.appTitle)} - Player do Servidor</title>
  <meta name="description" content="Assista aos capítulos transmitidos com o player do servidor dedicado.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-primary: ${accent.primary};
      --color-primary-hover: ${accent.hover};
      --color-primary-light: ${accent.light};
      --color-primary-border: ${accent.border};
      --bg-body: ${bg.body};
      --bg-surface: ${bg.surface};
      --border-color: ${bg.border};
      --bg-input: ${bg.input};
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      scroll-behavior: smooth;
      overflow-x: hidden;
    }

    body {
      background-color: var(--bg-body);
      color: var(--text-main);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      line-height: 1.5;
      overflow-x: hidden;
    }

    :focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    #player-section {
      scroll-margin-top: 5rem;
    }

    .player-wrapper:fullscreen {
      border-radius: 0;
      border: 0;
      display: flex;
      flex-direction: column;
      height: 100vh;
      width: 100vw;
      background: #000;
    }

    .player-wrapper:fullscreen .video-viewport {
      padding-top: 0;
      flex: 1;
      min-height: 0;
    }

    .primary-playback-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }

    header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(11, 15, 23, 0.95);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border-color);
      padding: 0 1.5rem;
      height: 4rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .brand {
      font-size: 1.25rem;
      font-weight: 700;
      color: #ffffff;
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .brand span {
      color: var(--color-primary);
    }

    .header-links {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      font-size: 0.875rem;
    }

    .header-links a, .header-links button {
      color: var(--text-muted);
      text-decoration: none;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 0.875rem;
      font-family: inherit;
      transition: color 0.15s ease;
    }

    .header-links a:hover, .header-links button:hover {
      color: #ffffff;
    }

    main {
      flex: 1;
      width: 100%;
      max-width: 1280px;
      margin: 0 auto;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .hero-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 1rem;
    }

    .kicker {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-bottom: 0.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    h1 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #ffffff;
    }

    .player-wrapper {
      position: relative;
      width: 100%;
      background: #000000;
      border-radius: 0.75rem;
      overflow: hidden;
      border: 1px solid var(--border-color);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
      transition: all 0.3s ease;
    }

    .player-wrapper.theater {
      max-width: 100vw;
      margin-left: calc(-50vw + 50%);
      margin-right: calc(-50vw + 50%);
      border-radius: 0;
    }

    .player-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.625rem 1rem;
      background: rgba(0, 0, 0, 0.85);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .player-topbar .title {
      color: #ffffff;
      font-weight: 600;
    }

    .player-controls-btns {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .icon-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #cbd5e1;
      padding: 0.35rem 0.65rem;
      border-radius: 0.375rem;
      cursor: pointer;
      font-size: 0.75rem;
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      text-decoration: none;
    }

    .icon-btn:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
    }

    .icon-btn.primary {
      background: var(--color-primary);
      color: #ffffff;
      border-color: var(--color-primary);
    }

    .icon-btn.primary:hover {
      background: var(--color-primary-hover);
    }

    .video-viewport {
      position: relative;
      width: 100%;
      padding-top: 56.25%; /* 16:9 Aspect Ratio */
      background: #000000;
    }

    .video-viewport video {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: #000000;
      object-fit: contain;
    }

    .player-bottombar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      background: var(--bg-surface);
      border-top: 1px solid var(--border-color);
      font-size: 0.75rem;
    }

    .nav-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: 0.75rem;
    }

    .episodes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }

    .ep-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: 0.75rem;
      padding: 1rem;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .ep-card:hover {
      border-color: rgba(255, 255, 255, 0.2);
      transform: translateY(-2px);
    }

    .ep-card.active {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 1px var(--color-primary-border);
      background: rgba(255, 255, 255, 0.03);
    }

    .ep-card-title {
      font-size: 1rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.25rem;
    }

    .ep-card.active .ep-card-title {
      color: var(--color-primary);
    }

    .ep-card-date {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
    }

    .ep-card-synopsis {
      font-size: 0.75rem;
      color: #cbd5e1;
      line-height: 1.4;
      margin-bottom: 1rem;
    }

    .ep-card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid var(--border-color);
      padding-top: 0.5rem;
      font-size: 0.75rem;
    }

    .lights-overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.92);
      z-index: 35;
    }

    .lights-overlay.active {
      display: block;
    }

    footer {
      border-top: 1px solid var(--border-color);
      background: var(--bg-surface);
      padding: 1.5rem;
      margin-top: 2rem;
      font-size: 0.75rem;
      color: var(--text-muted);
      text-align: center;
    }

    @media (max-width: 640px) {
      header { padding: 0 0.875rem; height: 3.5rem; }
      main { padding: 1rem 0.75rem; gap: 1.5rem; }
      .header-links { display: none; }
      h1 { font-size: 1.25rem; }
      .player-topbar { padding: 0.5rem 0.75rem; gap: 0.5rem; flex-wrap: wrap; }
      .player-bottombar { padding: 0.75rem; flex-direction: column; align-items: stretch; }
      .primary-playback-group { width: 100%; }
      .primary-playback-group .icon-btn { flex: 1; justify-content: center; min-height: 44px; font-size: 0.875rem; }
      .secondary-player-group { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; width: 100%; }
      .icon-btn { min-height: 40px; }
      .episodes-grid { grid-template-columns: 1fr; }
      #player-section { scroll-margin-top: 4rem; }
    }

    @media (min-width: 1600px) {
      main { max-width: 1680px; padding: 2rem 3rem; }
      .episodes-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1.25rem; }
      .icon-btn { min-height: 46px; padding: 0.65rem 1.15rem; font-size: 0.9375rem; }
      .ep-card { padding: 1.25rem; }
      .ep-card-title { font-size: 1.125rem; }
      .ep-card-synopsis { font-size: 0.875rem; }
      h1 { font-size: 2.25rem; }
    }
  </style>
</head>
<body>
  <div id="lightsOverlay" class="lights-overlay" onclick="toggleLights()"></div>

  <header>
    <a href="#" class="brand">
      <span>${escapeHtml(settings.appTitle)}</span>
    </a>
    <div class="header-links">
      <a href="#player-section">Player</a>
      <a href="#catalog-section">Capítulos</a>
      <button type="button" onclick="toggleTheater()">Modo Teatro</button>
      <button type="button" onclick="toggleLights()">Apagar Luzes</button>
    </div>
  </header>

  <main>
    <section id="player-section">
      <div class="hero-meta">
        <div>
          <div class="kicker">
            <span>Transmissão Oficial</span>
            <span>·</span>
            <span id="headerSlug">QAC</span>
            <span>·</span>
            <span style="color: #10b981;">Servidor Ativo</span>
          </div>
          <h1 id="headerTitle">Carregando capítulo...</h1>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <a id="directLinkBtn" href="${initialSrc}" target="_blank" rel="noreferrer" class="icon-btn">
            Baixar MP4 Direto ↗
          </a>
        </div>
      </div>

      <div id="playerWrapper" class="player-wrapper" style="margin-top: 1rem;">
        <div class="player-topbar">
          <div class="title" id="playerTopTitle">Player do Servidor</div>
          <div class="player-controls-btns">
            <button class="icon-btn" onclick="reloadPlayer()" title="Recarregar vídeo">↻ Recarregar</button>
            <button class="icon-btn" onclick="toggleLights()" title="Apagar luzes">☾ Luzes</button>
            <button class="icon-btn" onclick="toggleTheater()" title="Modo teatro">⛶ Teatro</button>
            <a id="topDirectLink" href="${initialSrc}" target="_blank" rel="noreferrer" class="icon-btn" title="Baixar ou abrir em nova aba">↗ Baixar / Aba</a>
          </div>
        </div>

        <div class="video-viewport" style="position: relative; background: #000;">
          <video
            id="mp4Player"
            src="${initialSrc}"
            controls
            playsinline
            preload="metadata">
          </video>
          <div id="mp4ErrorBox" style="display:none;position:absolute;inset:0;background:rgba(5,7,10,0.95);z-index:5;flex-direction:column;align-items:center;justify-content:center;padding:1.5rem;text-align:center;gap:0.75rem;">
            <div style="font-size:0.95rem;font-weight:600;color:#fff;">Não foi possível reproduzir o MP4 diretamente.</div>
            <div style="font-size:0.75rem;color:#94a3b8;max-width:420px;">Este capítulo pode ainda não estar disponível nessa data ou a conexão foi interrompida. Tente recarregar ou baixar o arquivo diretamente.</div>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;justify-content:center;">
              <button type="button" class="icon-btn" onclick="reloadPlayer()">↻ Recarregar</button>
              <a id="errorDownloadBtn" href="${initialSrc}" target="_blank" rel="noreferrer" class="icon-btn primary">⬇ Baixar MP4</a>
            </div>
          </div>
        </div>

        <div class="player-bottombar" style="flex-wrap: wrap; gap: 0.75rem;">
          <div class="primary-playback-group">
            <button type="button" class="icon-btn primary" id="playPauseBtn" onclick="togglePlayPause()" title="Reproduzir / Pausar (Espaço ou K)">▶ Play</button>
            <button type="button" class="icon-btn" id="fullscreenBtn" onclick="toggleFullscreen()" title="Tela Cheia (F)">⛶ Tela Cheia</button>
            <span id="playerStatusBadge" style="color: #94a3b8; font-size: 0.75rem; margin-left: 0.25rem;">MP4 direto sem anúncios</span>
          </div>
          <div class="secondary-player-group" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
            <button type="button" class="icon-btn" id="copyLinkBtn" onclick="copyCurrentLink()">Copiar Link</button>
            <a id="bottomDownloadBtn" href="${initialSrc}" target="_blank" rel="noreferrer" class="icon-btn">⬇ Baixar MP4</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Navigation Buttons -->
    <section class="nav-bar">
      <div style="display: flex; gap: 0.5rem;">
        <button id="prevBtn" class="icon-btn" onclick="goToPrev()">← Mais Recente</button>
        <button id="nextBtn" class="icon-btn primary" onclick="goToNext()">Capítulo Anterior →</button>
      </div>
      <div style="font-size: 0.8125rem; color: var(--text-muted);" id="currentEpisodeCounter">
        Capítulo 1 de ${sortedEpisodes.length}
      </div>
    </section>

    <!-- Catalog Section -->
    <section id="catalog-section">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
        <div>
          <h2 style="font-size: 1.125rem; font-weight: 700;">Lista de Capítulos</h2>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.125rem;">Ordem por data: mais recente para mais antigo · Atualização automática até hoje</p>
        </div>
        <span style="font-size: 0.75rem; color: var(--text-muted);" id="catalogCounter">Total de episódios</span>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1rem; align-items: center;">
        <input
          id="searchInput"
          type="text"
          placeholder="Buscar por número, data (ex: 2026-10-27) ou código..."
          style="flex: 1; min-width: 220px; background: var(--bg-input); border: 1px solid var(--border-color); color: var(--text-main); padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.8125rem; font-family: inherit;"
          oninput="handleSearch(this.value)"
        />
        <div id="rangeTabs" style="display: flex; flex-wrap: wrap; gap: 0.35rem;"></div>
      </div>

      <div id="episodesContainer" class="episodes-grid"></div>
    </section>
  </main>

  <footer>
    <p>${escapeHtml(settings.appTitle)} · Arquivo único HTML auto-contido</p>
    <p style="margin-top: 0.25rem; opacity: 0.6;">Executável localmente sem dependências ou servidor Node.js.</p>
  </footer>

  <script>
    const EPISODES = ${episodesJson}.slice().sort((a, b) => {
      const da = a.rawDate || '';
      const db = b.rawDate || '';
      if (da !== db) return db.localeCompare(da);
      return b.chapterNumber - a.chapterNumber;
    });
    const VDKIX_BASE_URL = 'https://img.vdkix.com:9001';
    const SERIES_START_DATE = ${JSON.stringify(SERIES_START_DATE)};
    const SKIPPED_DATES = new Set(${JSON.stringify(SKIPPED_DATES_LIST)});
    const MONTH_NAMES_PT = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const RANGE_SIZE = 50;
    let currentIndex = 0;
    let currentRange = 0;
    let searchTerm = '';
    let isTheater = false;
    let isLightsOff = false;

    function getTodayBrazilIso() {
      try {
        const formatted = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/Sao_Paulo',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).format(new Date());
        if (/^\\d{4}-\\d{2}-\\d{2}$/.test(formatted)) return formatted;
      } catch (e) {}
      const now = new Date();
      return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    }

    function formatDatePtBR(isoDate) {
      const parts = isoDate.split('-').map(Number);
      return String(parts[2]).padStart(2, '0') + ' de ' + MONTH_NAMES_PT[parts[1] - 1] + ' de ' + parts[0];
    }

    function syncEpisodesUpToToday() {
      const todayIso = getTodayBrazilIso();
      if (todayIso < SERIES_START_DATE) return;
      const existingIds = new Set(EPISODES.map((ep) => ep.id));
      const existingDates = new Set(EPISODES.filter((ep) => !ep.isCustom).map((ep) => ep.rawDate));
      const cursor = new Date(SERIES_START_DATE + 'T12:00:00Z');
      let chapterNumber = 0;
      let added = false;

      while (true) {
        const iso = cursor.toISOString().split('T')[0];
        if (iso > todayIso) break;
        if (cursor.getUTCDay() !== 0 && !SKIPPED_DATES.has(iso)) {
          chapterNumber++;
          const id = 'qac-' + chapterNumber;
          if (!existingIds.has(id) && !existingDates.has(iso)) {
            const airDate = formatDatePtBR(iso);
            const padded = String(chapterNumber).padStart(3, '0');
            EPISODES.push({
              id: id,
              chapterNumber: chapterNumber,
              title: 'Capítulo ' + chapterNumber,
              airDate: airDate,
              rawDate: iso,
              streamUrl: VDKIX_BASE_URL + '/?55' + iso.replace(/-/g, '') + '&x',
              slug: 'QAC-' + padded,
              synopsis: 'Quem Ama Cuida — Temporada 1, Episódio ' + chapterNumber + '. Exibição de ' + airDate + ' (MP4 direto sem anúncios).',
              isCustom: false
            });
            added = true;
          }
        }
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }

      if (added) {
        EPISODES.sort((a, b) => {
          const da = a.rawDate || '';
          const db = b.rawDate || '';
          if (da !== db) return db.localeCompare(da);
          return b.chapterNumber - a.chapterNumber;
        });
      }
    }

    function resolveStreamUrl(ep) {
      if (!ep) return 'about:blank';
      if (ep.isCustom) return ep.streamUrl;
      const compactDate = (ep.rawDate || '').replace(/-/g, '');
      return VDKIX_BASE_URL + '/?55' + compactDate + '&x';
    }

    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function init() {
      syncEpisodesUpToToday();
      if (!EPISODES.length) return;
      const mp4El = document.getElementById('mp4Player');
      const errBox = document.getElementById('mp4ErrorBox');
      if (mp4El && errBox) {
        mp4El.addEventListener('error', () => {
          if (mp4El.getAttribute('src') && mp4El.getAttribute('src') !== 'about:blank') {
            errBox.style.display = 'flex';
          }
          updatePlayPauseButton(false);
        });
        mp4El.addEventListener('canplay', () => {
          errBox.style.display = 'none';
        });
        mp4El.addEventListener('play', () => updatePlayPauseButton(true));
        mp4El.addEventListener('pause', () => updatePlayPauseButton(false));
        mp4El.addEventListener('ended', () => updatePlayPauseButton(false));
      }

      document.addEventListener('fullscreenchange', updateFullscreenButton);
      document.addEventListener('webkitfullscreenchange', updateFullscreenButton);

      try {
        const savedId = localStorage.getItem('cinestream_standalone_current_id_v6');
        if (savedId) {
          const foundIdx = EPISODES.findIndex((ep) => ep.id === savedId);
          currentIndex = foundIdx >= 0 ? foundIdx : 0;
        } else {
          // Inicia pelo capítulo mais recente (ordem decrescente)
          currentIndex = 0;
        }
      } catch (e) {
        currentIndex = 0;
      }
      currentRange = Math.floor(currentIndex / RANGE_SIZE);

      renderRangeTabs();
      renderCatalog();
      loadEpisode(currentIndex, false);

      window.addEventListener('keydown', (e) => {
        const tag = e.target ? e.target.tagName : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') goToNext();
        if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') goToPrev();
        if (e.key === 't' || e.key === 'T') toggleTheater();
        if (e.key === 'l' || e.key === 'L') toggleLights();
        if (e.key === 'r' || e.key === 'R') reloadPlayer();
        if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          toggleFullscreen();
        }
        if ((e.key === 'k' || e.key === 'K' || e.code === 'Space') && tag !== 'BUTTON' && tag !== 'A' && tag !== 'VIDEO') {
          e.preventDefault();
          togglePlayPause();
        }
        if (e.key === 'Escape' && isLightsOff) toggleLights();
      });
    }

    function updatePlayPauseButton(playing) {
      const btn = document.getElementById('playPauseBtn');
      if (!btn) return;
      btn.textContent = playing ? '⏸ Pausar' : '▶ Play';
      btn.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproduzir vídeo');
    }

    function togglePlayPause() {
      const mp4El = document.getElementById('mp4Player');
      if (!mp4El) return;
      if (mp4El.paused || mp4El.ended) {
        const p = mp4El.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        mp4El.pause();
      }
    }

    function updateFullscreenButton() {
      const btn = document.getElementById('fullscreenBtn');
      if (!btn) return;
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      btn.textContent = isFs ? '🗗 Sair da Tela Cheia' : '⛶ Tela Cheia';
      btn.setAttribute('aria-label', isFs ? 'Sair da tela cheia' : 'Tela cheia');
    }

    function toggleFullscreen() {
      const wrapper = document.getElementById('playerWrapper');
      const mp4El = document.getElementById('mp4Player');
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (isFs) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        return;
      }
      if (wrapper && wrapper.requestFullscreen) {
        wrapper.requestFullscreen().catch(() => {
          if (mp4El && mp4El.webkitEnterFullscreen) mp4El.webkitEnterFullscreen();
        });
      } else if (mp4El && mp4El.requestFullscreen) {
        mp4El.requestFullscreen().catch(() => {});
      } else if (mp4El && mp4El.webkitEnterFullscreen) {
        mp4El.webkitEnterFullscreen();
      }
    }

    function scrollToPlayer() {
      const section = document.getElementById('player-section');
      if (section && section.scrollIntoView) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function loadEpisode(index, shouldScroll) {
      if (index < 0 || index >= EPISODES.length) return;
      currentIndex = index;
      const ep = EPISODES[index];
      try {
        localStorage.setItem('cinestream_standalone_current_id_v6', ep.id);
      } catch (e) {}

      const targetRange = Math.floor(index / RANGE_SIZE);
      if (searchTerm === '' && targetRange !== currentRange) {
        currentRange = targetRange;
        renderRangeTabs();
        renderCatalog();
      }

      const activeUrl = resolveStreamUrl(ep);
      const mp4El = document.getElementById('mp4Player');
      const errBox = document.getElementById('mp4ErrorBox');

      if (errBox) errBox.style.display = 'none';
      if (mp4El && mp4El.getAttribute('src') !== activeUrl) {
        updatePlayPauseButton(false);
        mp4El.src = activeUrl;
        mp4El.load();
      }

      document.getElementById('headerTitle').textContent = ep.title + ' (' + ep.airDate + ')';
      document.getElementById('headerSlug').textContent = ep.slug;
      document.getElementById('playerTopTitle').textContent = ep.title + ' · ' + ep.airDate;
      ['directLinkBtn', 'topDirectLink', 'errorDownloadBtn', 'bottomDownloadBtn'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = activeUrl;
      });

      document.getElementById('currentEpisodeCounter').textContent =
        'Capítulo ' + (index + 1) + ' de ' + EPISODES.length;

      document.getElementById('prevBtn').disabled = (index === 0);
      document.getElementById('prevBtn').style.opacity = (index === 0) ? '0.4' : '1';

      document.getElementById('nextBtn').disabled = (index === EPISODES.length - 1);
      document.getElementById('nextBtn').style.opacity = (index === EPISODES.length - 1) ? '0.4' : '1';

      updateCatalogActive();

      if (shouldScroll !== false) {
        requestAnimationFrame(scrollToPlayer);
      }
    }

    function renderRangeTabs() {
      const tabsEl = document.getElementById('rangeTabs');
      if (!tabsEl) return;
      tabsEl.innerHTML = '';
      if (EPISODES.length <= RANGE_SIZE || searchTerm !== '') return;

      const totalRanges = Math.ceil(EPISODES.length / RANGE_SIZE);
      for (let r = 0; r < totalRanges; r++) {
        const start = r * RANGE_SIZE;
        const end = Math.min(start + RANGE_SIZE, EPISODES.length);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'icon-btn' + (r === currentRange ? ' primary' : '');
        btn.textContent = 'Cap. ' + EPISODES[start].chapterNumber + '–' + EPISODES[end - 1].chapterNumber;
        btn.onclick = () => {
          currentRange = r;
          renderRangeTabs();
          renderCatalog();
        };
        tabsEl.appendChild(btn);
      }
    }

    function handleSearch(val) {
      searchTerm = (val || '').trim().toLowerCase();
      renderRangeTabs();
      renderCatalog();
    }

    function renderCatalog() {
      const container = document.getElementById('episodesContainer');
      container.innerHTML = '';
      document.getElementById('catalogCounter').textContent = EPISODES.length + ' capítulos disponíveis';

      let list;
      if (searchTerm !== '') {
        list = EPISODES
          .map((ep, idx) => ({ ep, idx }))
          .filter(({ ep }) =>
            ep.title.toLowerCase().includes(searchTerm) ||
            ep.airDate.toLowerCase().includes(searchTerm) ||
            (ep.rawDate || '').includes(searchTerm) ||
            ep.slug.toLowerCase().includes(searchTerm) ||
            String(ep.chapterNumber).includes(searchTerm)
          );
      } else {
        const start = currentRange * RANGE_SIZE;
        const end = Math.min(start + RANGE_SIZE, EPISODES.length);
        list = EPISODES.slice(start, end).map((ep, offset) => ({ ep, idx: start + offset }));
      }

      if (list.length === 0) {
        container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.875rem;">Nenhum capítulo encontrado.</div>';
        return;
      }

      list.forEach(({ ep, idx }) => {
        const card = document.createElement('div');
        card.className = 'ep-card' + (idx === currentIndex ? ' active' : '');
        card.id = 'ep-card-' + idx;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.onclick = () => loadEpisode(idx, true);
        card.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            loadEpisode(idx, true);
          }
        };

        card.innerHTML = \`
          <div>
            <div class="ep-card-title">\${esc(ep.title)}</div>
            <div class="ep-card-date">\${esc(ep.airDate)} · \${esc(ep.slug)}</div>
            <div class="ep-card-synopsis">\${esc(ep.synopsis || 'Transmissão no player do servidor oficial.')}</div>
          </div>
          <div class="ep-card-footer">
            <span style="color: var(--color-primary); font-weight: 600;">\${idx === currentIndex ? '▶ Assistindo' : 'Assistir'}</span>
            <a href="\${esc(ep.streamUrl)}" target="_blank" rel="noreferrer" class="icon-btn" onclick="event.stopPropagation()">↗ MP4</a>
          </div>
        \`;
        container.appendChild(card);
      });
    }

    function updateCatalogActive() {
      EPISODES.forEach((_, idx) => {
        const card = document.getElementById('ep-card-' + idx);
        if (card) {
          const footerLabel = card.querySelector('.ep-card-footer span');
          if (idx === currentIndex) {
            card.classList.add('active');
            if (footerLabel) footerLabel.textContent = '▶ Assistindo';
          } else {
            card.classList.remove('active');
            if (footerLabel) footerLabel.textContent = 'Assistir';
          }
        }
      });
    }

    function goToNext() {
      if (currentIndex < EPISODES.length - 1) {
        loadEpisode(currentIndex + 1);
      }
    }

    function goToPrev() {
      if (currentIndex > 0) {
        loadEpisode(currentIndex - 1);
      }
    }

    function toggleTheater() {
      isTheater = !isTheater;
      const el = document.getElementById('playerWrapper');
      if (isTheater) {
        el.classList.add('theater');
      } else {
        el.classList.remove('theater');
      }
    }

    function toggleLights() {
      isLightsOff = !isLightsOff;
      const overlay = document.getElementById('lightsOverlay');
      const wrapper = document.getElementById('playerWrapper');
      if (isLightsOff) {
        overlay.classList.add('active');
        wrapper.style.zIndex = '40';
      } else {
        overlay.classList.remove('active');
        wrapper.style.zIndex = 'auto';
      }
    }

    function reloadPlayer() {
      const ep = EPISODES[currentIndex];
      if (!ep) return;
      const activeUrl = resolveStreamUrl(ep);
      const errBox = document.getElementById('mp4ErrorBox');
      if (errBox) errBox.style.display = 'none';
      const mp4El = document.getElementById('mp4Player');
      if (mp4El) {
        mp4El.src = activeUrl;
        mp4El.load();
      }
    }

    function copyCurrentLink() {
      const ep = EPISODES[currentIndex];
      if (ep && navigator.clipboard) {
        const activeUrl = resolveStreamUrl(ep);
        navigator.clipboard.writeText(activeUrl).then(() => {
          const btn = document.getElementById('copyLinkBtn');
          if (btn) {
            const orig = btn.textContent;
            btn.textContent = 'Link Copiado!';
            setTimeout(() => { btn.textContent = orig; }, 2000);
          }
        });
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  </script>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
