type Player = {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
};

type PlayerEvent = { target: Player; data?: number };

declare global {
  interface Window {
    YT?: { Player: new (element: HTMLElement, options: unknown) => Player };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const LIGHTS_KEY = "sgs-lights";

function iosLike(): boolean {
  const agent = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(agent)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function loadApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  const waiting = (window as Window & { __sgsYt?: Promise<void> }).__sgsYt;
  if (waiting) return waiting;
  const promise = new Promise<void>((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(script);
  });
  (window as Window & { __sgsYt?: Promise<void> }).__sgsYt = promise;
  return promise;
}

function fadeThenPause(player: Player) {
  let volume = 100;
  try {
    player.unMute();
    player.setVolume(100);
  } catch {
    player.pauseVideo();
    return;
  }
  const step = window.setInterval(() => {
    volume -= 8;
    try {
      player.setVolume(Math.max(0, volume));
    } catch {
      window.clearInterval(step);
      player.pauseVideo();
      return;
    }
    if (volume <= 0) {
      window.clearInterval(step);
      try {
        player.pauseVideo();
      } catch {
        /* already stopped */
      }
    }
  }, 900);
}

function bindPlayer(embed: HTMLElement) {
  if (embed.dataset.ready === "1") return;
  const button = embed.querySelector("button");
  if (!button) return;
  embed.dataset.ready = "1";
  const root = embed.closest<HTMLElement>(".listen") ?? embed;
  const select = root.querySelector<HTMLSelectElement>("[data-timer]");
  const status = root.querySelector<HTMLElement>("[data-timer-status]");
  let timerId = 0;
  let player: Player | undefined;

  const clearTimer = () => {
    if (timerId) window.clearTimeout(timerId);
    timerId = 0;
  };

  const writeStatus = () => {
    if (!status) return;
    const minutes = Number(select?.value || 0);
    if (!minutes) {
      status.textContent = "";
      return;
    }
    status.textContent = iosLike()
      ? `Pauses after ${minutes} minutes.`
      : `Eases down, then pauses, after ${minutes} minutes.`;
  };

  const schedule = () => {
    clearTimer();
    writeStatus();
    const minutes = Number(select?.value || 0);
    if (!minutes || !player) return;
    const fadeMs = iosLike() ? 0 : 16_000;
    const wait = Math.max(0, minutes * 60_000 - fadeMs);
    timerId = window.setTimeout(() => {
      if (!player) return;
      if (iosLike()) player.pauseVideo();
      else fadeThenPause(player);
    }, wait);
  };

  select?.addEventListener("change", schedule);
  writeStatus();

  button.addEventListener("click", async () => {
    const id = embed.dataset.youtube;
    if (!id) return;
    const title = button.dataset.title || "YouTube video";
    const mount = document.createElement("div");
    embed.replaceChildren(mount);
    await loadApi();
    if (!window.YT?.Player) return;
    player = new window.YT.Player(mount, {
      videoId: id,
      width: "1280",
      height: "720",
      playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
      events: {
        onReady: (event: PlayerEvent) => {
          player = event.target;
          event.target.playVideo();
          const frame = embed.querySelector("iframe");
          if (frame) frame.title = title;
          schedule();
        },
      },
    });
  });
}

function bindLights() {
  const button = document.querySelector<HTMLButtonElement>("[data-lights]");
  const apply = (down: boolean) => {
    document.documentElement.classList.toggle("lights-down", down);
    if (!button) return;
    button.setAttribute("aria-pressed", down ? "true" : "false");
    button.textContent = down ? "Lights up" : "Lights down";
  };
  apply(document.documentElement.classList.contains("lights-down"));
  if (!button || button.dataset.bound === "1") return;
  button.dataset.bound = "1";
  button.addEventListener("click", () => {
    const down = !document.documentElement.classList.contains("lights-down");
    apply(down);
    try {
      localStorage.setItem(LIGHTS_KEY, down ? "down" : "up");
    } catch {
      /* private mode */
    }
  });
}

function bindCatalogue() {
  const bar = document.querySelector<HTMLElement>("[data-catalogue]");
  if (!bar || bar.dataset.bound === "1") return;
  bar.dataset.bound = "1";
  const select = bar.querySelector<HTMLSelectElement>("[data-place]");

  const themeFromHash = () => {
    const hash = location.hash.replace("#", "");
    return hash || "all";
  };

  const apply = () => {
    const theme = themeFromHash();
    const place = select?.value ?? "";
    let visible = 0;
    document.querySelectorAll<HTMLElement>("[data-place-group]").forEach((group) => {
      const cards = group.querySelectorAll<HTMLElement>("[data-kind]");
      cards.forEach((card) => {
        const kind = card.dataset.kind || "";
        const themes = (card.dataset.themes || "").split(/\s+/);
        const cardPlace = card.dataset.place || "";
        let show = true;
        if (theme === "shorts") show = kind === "short";
        else if (theme === "long") show = kind === "compilation";
        else if (theme !== "all") show = themes.includes(theme);
        if (place && cardPlace !== place) show = false;
        card.hidden = !show;
        if (show) visible += 1;
      });
      group.hidden = ![...cards].some((card) => !card.hidden);
    });
    document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.filter === theme ? "true" : "false");
    });
    const empty = document.querySelector<HTMLElement>("[data-catalogue-empty]");
    if (empty) empty.hidden = visible > 0;
  };

  bar.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.filter || "all";
      const hash = name === "all" ? "" : `#${name}`;
      const query = select?.value ? `?place=${encodeURIComponent(select.value)}` : "";
      history.replaceState(null, "", `${location.pathname}${query}${hash}`);
      apply();
    });
  });

  select?.addEventListener("change", () => {
    const theme = themeFromHash();
    const hash = !theme || theme === "all" ? "" : `#${theme}`;
    const query = select.value ? `?place=${encodeURIComponent(select.value)}` : "";
    history.replaceState(null, "", `${location.pathname}${query}${hash}`);
    apply();
  });

  const initial = new URLSearchParams(location.search).get("place");
  if (select && initial && [...select.options].some((option) => option.value === initial)) {
    select.value = initial;
  }
  apply();
  window.addEventListener("hashchange", apply);
}

bindLights();
document.querySelectorAll<HTMLElement>("[data-youtube]").forEach(bindPlayer);
bindCatalogue();
