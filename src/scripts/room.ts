type Player = {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getDuration: () => number;
  getCurrentTime: () => number;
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

function fadeThenPause(player: Player, fadeMs = 30_000) {
  let volume = 100;
  const steps = 15;
  const every = Math.max(200, Math.round(fadeMs / steps));
  try {
    player.unMute();
    player.setVolume(100);
  } catch {
    player.pauseVideo();
    return;
  }
  const step = window.setInterval(() => {
    volume -= 100 / steps;
    try {
      player.setVolume(Math.max(0, Math.round(volume)));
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
  }, every);
}

function bindPlayer(embed: HTMLElement) {
  if (embed.dataset.ready === "1") return;
  const button = embed.querySelector("button");
  if (!button) return;
  embed.dataset.ready = "1";
  const root = embed.closest<HTMLElement>(".listen") ?? embed;
  const status = root.querySelector<HTMLElement>("[data-timer-status]");
  let timerId = 0;
  let endWatch = 0;
  let player: Player | undefined;

  const choice = () =>
    root.querySelector<HTMLButtonElement>("[data-timer-value][aria-pressed='true']")?.dataset.timerValue || "0";

  const clearTimer = () => {
    if (timerId) window.clearTimeout(timerId);
    if (endWatch) window.clearInterval(endWatch);
    timerId = 0;
    endWatch = 0;
  };

  const writeStatus = () => {
    if (!status) return;
    const mode = choice();
    if (mode === "0") {
      status.textContent = "";
      return;
    }
    if (mode === "end") {
      status.textContent = iosLike()
        ? "Pauses about 90 seconds before the end."
        : "Eases down, then pauses, about 90 seconds before the end.";
      return;
    }
    status.textContent = iosLike()
      ? `Pauses after ${mode} minutes.`
      : `Eases down, then pauses, after ${mode} minutes.`;
  };

  const watchEnd = () => {
    endWatch = window.setInterval(() => {
      if (!player) return;
      let duration = 0;
      let current = 0;
      try {
        duration = player.getDuration();
        current = player.getCurrentTime();
      } catch {
        return;
      }
      if (!duration || duration < 5) return;
      const pauseAt = Math.max(0, duration - 90);
      const fadeAt = Math.max(0, pauseAt - 30);
      if (current >= pauseAt) {
        window.clearInterval(endWatch);
        endWatch = 0;
        try {
          player.pauseVideo();
        } catch {
          /* already stopped */
        }
        return;
      }
      if (!iosLike() && current >= fadeAt) {
        const span = Math.max(1, pauseAt - fadeAt);
        const volume = Math.round(100 * (1 - (current - fadeAt) / span));
        try {
          player.unMute();
          player.setVolume(Math.max(0, volume));
        } catch {
          /* volume is not available; the pause still happens */
        }
      }
    }, 1000);
  };

  const schedule = () => {
    clearTimer();
    writeStatus();
    if (!player) return;
    const mode = choice();
    if (mode === "0") return;
    if (mode === "end") {
      watchEnd();
      return;
    }
    const minutes = Number(mode);
    if (!minutes) return;
    const fadeMs = iosLike() ? 0 : 30_000;
    const wait = Math.max(0, minutes * 60_000 - fadeMs);
    timerId = window.setTimeout(() => {
      if (!player) return;
      if (iosLike()) player.pauseVideo();
      else fadeThenPause(player, 30_000);
    }, wait);
  };

  root.querySelectorAll<HTMLButtonElement>("[data-timer-value]").forEach((chip) => {
    chip.addEventListener("click", () => {
      root.querySelectorAll<HTMLButtonElement>("[data-timer-value]").forEach((other) => {
        other.setAttribute("aria-pressed", other === chip ? "true" : "false");
      });
      schedule();
    });
  });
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
      playerVars: { autoplay: 1, rel: 0, playsinline: 1, enablejsapi: 1, modestbranding: 1 },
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
  const setDown = (down: boolean) => {
    apply(down);
    try {
      localStorage.setItem(LIGHTS_KEY, down ? "down" : "up");
    } catch {
      /* private mode */
    }
  };
  button.addEventListener("click", () => {
    setDown(!document.documentElement.classList.contains("lights-down"));
  });
  if (document.documentElement.dataset.lightsTap === "1") return;
  document.documentElement.dataset.lightsTap = "1";
  document.addEventListener("click", (event) => {
    if (!document.documentElement.classList.contains("lights-down")) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-lights]") || target.closest(".listen") || target.closest("iframe")) return;
    setDown(false);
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

function bindShare() {
  document.querySelectorAll<HTMLButtonElement>("[data-share]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", async () => {
      const title = button.dataset.shareTitle || document.title;
      const url = button.dataset.shareUrl || location.href;
      if (navigator.share) {
        try {
          await navigator.share({ title, url });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
    });
  });
}

function nextCadence(): Date | undefined {
  const zone = "America/New_York";
  const wanted = new Set([1, 2, 5]);
  const now = Date.now();
  for (let day = 0; day < 10; day += 1) {
    const probe = new Date(now + day * 86_400_000);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
    }).formatToParts(probe);
    const value = (type: string) => parts.find((part) => part.type === type)?.value || "";
    const year = Number(value("year"));
    const month = Number(value("month"));
    const date = Number(value("day"));
    const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(value("weekday"));
    if (!wanted.has(weekday)) continue;
    const guess = Date.UTC(year, month - 1, date, 19, 30);
    const shown = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date(guess));
    const shownValue = (type: string) => Number(shown.find((part) => part.type === type)?.value || "0");
    const asUtc = Date.UTC(shownValue("year"), shownValue("month") - 1, shownValue("day"), shownValue("hour"), shownValue("minute"));
    const slot = new Date(guess + (Date.UTC(year, month - 1, date, 19, 30) - asUtc));
    if (slot.getTime() > now + 60_000) return slot;
  }
  return undefined;
}

function bindCadence() {
  const slot = nextCadence();
  if (!slot) return;
  let local = "";
  try {
    local = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      hour: "numeric",
      minute: "2-digit",
    }).format(slot);
  } catch {
    return;
  }
  document.querySelectorAll<HTMLElement>("[data-local-time]").forEach((node) => {
    node.textContent = `(that's ${local} where you are)`;
  });
}

bindLights();
document.querySelectorAll<HTMLElement>("[data-youtube]").forEach(bindPlayer);
bindCatalogue();
bindShare();
bindCadence();
