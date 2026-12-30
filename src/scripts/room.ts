type Player = {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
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

function silenceReadingRain() {
  const button = document.querySelector<HTMLButtonElement>("[data-rain]");
  if (button?.getAttribute("aria-pressed") === "true") button.click();
}

function bindExistingFrame(embed: HTMLElement, iframe: HTMLIFrameElement) {
  if (embed.dataset.ready === "1") return;
  embed.dataset.ready = "1";
  const root = embed.closest<HTMLElement>(".listen") ?? embed;
  const status = root.querySelector<HTMLElement>("[data-timer-status]");
  let timerId = 0;
  let endWatch = 0;
  let player: Player | undefined;
  let starting: Promise<void> | null = null;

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
        ? "Pauses when the story ends."
        : "Eases down, then pauses, when the story ends.";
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
      const fadeAt = Math.max(0, pauseAt - 30);
      if (!iosLike() && current >= fadeAt) {
        const span = Math.max(1, pauseAt - fadeAt);
        const volume = Math.round(100 * (1 - (current - fadeAt) / span));
        try {
          player.unMute();
          player.setVolume(Math.max(0, volume));
        } catch {
          /* pause still happens */
        }
      }
    }, 1000);
  };

  const schedule = () => {
    clearTimer();
    const previewSeconds = Number(embed.dataset.previewSeconds || 0);
    if (previewSeconds && player) {
      if (status) status.textContent = "Thirty seconds, then it pauses.";
      const fadeMs = iosLike() ? 0 : 4_000;
      timerId = window.setTimeout(() => {
        if (!player) return;
        if (iosLike()) player.pauseVideo();
        else fadeThenPause(player, 4_000);
      }, Math.max(0, previewSeconds * 1000 - fadeMs));
      return;
    }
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
    timerId = window.setTimeout(() => {
      if (!player) return;
      if (iosLike()) player.pauseVideo();
      else fadeThenPause(player, 30_000);
    }, waitMs(minutes, fadeMs));
  };

  const ensurePlayer = () => {
    if (player) return Promise.resolve();
    if (starting) return starting;
    starting = (async () => {
      silenceReadingRain();
      const src = new URL(iframe.src, location.href);
      if (src.searchParams.get("enablejsapi") !== "1") {
        src.searchParams.set("enablejsapi", "1");
        iframe.src = src.toString();
      }
      await loadApi();
      await new Promise<void>((resolve) => {
        player = new window.YT!.Player(iframe, {
          events: {
            onReady: (event: PlayerEvent) => {
              player = event.target;
              (embed as HTMLElement & { __sgsPlayer?: Player }).__sgsPlayer = event.target;
              resolve();
            },
          },
        });
      });
    })();
    return starting;
  };

  root.querySelectorAll<HTMLButtonElement>("[data-timer-value]").forEach((chip) => {
    chip.addEventListener("click", async () => {
      root.querySelectorAll<HTMLButtonElement>("[data-timer-value]").forEach((other) => {
        other.setAttribute("aria-pressed", other === chip ? "true" : "false");
      });
      // Show the chosen timer at once; the YouTube player can take a few seconds to become ready.
      writeStatus();
      if (choice() !== "0") await ensurePlayer();
      schedule();
    });
  });
  embed.addEventListener("sgs-preview", async () => {
    await ensurePlayer();
    try {
      player?.seekTo(0, true);
      player?.setVolume(100);
      player?.playVideo();
    } catch {
      /* ready handler still schedules */
    }
    schedule();
  });
  writeStatus();
}

function waitMs(minutes: number, fadeMs: number) {
  return Math.max(0, minutes * 60_000 - fadeMs);
}

function bindPlayer(embed: HTMLElement) {
  if (embed.dataset.ready === "1") return;
  const existing = embed.querySelector("iframe");
  if (existing) {
    bindExistingFrame(embed, existing);
    return;
  }
  const button = embed.querySelector("button");
  if (!button) return;
  embed.dataset.ready = "1";
  let startingPoster: Promise<void> | undefined;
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
        ? "Pauses when the story ends."
        : "Eases down, then pauses, when the story ends.";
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
    const previewSeconds = Number(embed.dataset.previewSeconds || 0);
    if (previewSeconds && player) {
      if (status) status.textContent = "Thirty seconds, then it pauses.";
      const fadeMs = iosLike() ? 0 : 4_000;
      timerId = window.setTimeout(() => {
        if (!player) return;
        if (iosLike()) player.pauseVideo();
        else fadeThenPause(player, 4_000);
        const keep = embed.closest("[data-preview-root]")?.querySelector<HTMLElement>("[data-keep-listening]");
        if (keep) keep.hidden = false;
      }, Math.max(0, previewSeconds * 1000 - fadeMs));
      return;
    }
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
  embed.addEventListener("sgs-reschedule", () => schedule());

  const startPoster = () => {
    if (player) return Promise.resolve();
    if (startingPoster) return startingPoster;
    startingPoster = (async () => {
      const id = embed.dataset.youtube;
      if (!id) return;
      const title = button.dataset.title || "YouTube video";
      const mount = document.createElement("div");
      embed.replaceChildren(mount);
      silenceReadingRain();
      await loadApi();
      if (!window.YT?.Player) return;
      await new Promise<void>((resolve) => {
        player = new window.YT!.Player(mount, {
          host: "https://www.youtube-nocookie.com",
          videoId: id,
          width: "1280",
          height: "720",
          playerVars: { autoplay: 1, rel: 0, playsinline: 1, enablejsapi: 1, modestbranding: 1 },
          events: {
            onReady: (event: PlayerEvent) => {
              player = event.target;
              (embed as HTMLElement & { __sgsPlayer?: Player }).__sgsPlayer = event.target;
              event.target.playVideo();
              const frame = embed.querySelector("iframe");
              if (frame) frame.title = title;
              schedule();
              resolve();
            },
          },
        });
      });
    })();
    return startingPoster;
  };

  button.addEventListener("click", () => {
    void startPoster();
  });
  embed.addEventListener("sgs-preview", async () => {
    await startPoster();
    try {
      player?.seekTo(0, true);
      player?.setVolume(100);
      player?.playVideo();
    } catch {
      /* the ready handler schedules the thirty seconds */
    }
    schedule();
  });
}

function bindLights() {
  const button = document.querySelector<HTMLButtonElement>("[data-lights]");
  const apply = (down: boolean) => {
    document.documentElement.classList.toggle("lights-down", down);
    if (!button) return;
    const label = down ? "Lights up" : "Lights down";
    button.setAttribute("aria-pressed", down ? "true" : "false");
    button.setAttribute("aria-label", label);
    const text = button.querySelector(".tool-label");
    if (text) text.textContent = label;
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
    if (target.closest("[data-lights]") || target.closest("[data-rain]") || target.closest(".listen") || target.closest("iframe")) return;
    setDown(false);
  });
}

function bindCatalogue() {
  const bar = document.querySelector<HTMLElement>("[data-catalogue]");
  if (!bar || bar.dataset.bound === "1") return;
  bar.dataset.bound = "1";
  const select = bar.querySelector<HTMLSelectElement>("[data-place]");
  const quick = bar.querySelector<HTMLElement>("[data-quick-filter]");
  const cards = [...bar.querySelectorAll<HTMLElement>("[data-kind]")];
  const total = cards.length;

  // Quick filter state (length + setting). The older theme buttons and their #rain/#sea/#train links stay in charge of the theme.
  let length = "all";
  let setting = "all";
  const lengths = new Set(["all", "long", "three", "under2", "short"]);
  const settings = new Set(["all", "rain", "snow", "sea", "train", "inns"]);

  const themeFromHash = () => {
    const hash = location.hash.replace("#", "");
    // The quick filter below owns rain, sea, train and snow, so those older links simply preselect its setting.
    if (quick && (hash === "rain" || hash === "sea" || hash === "train" || hash === "snow" || hash === "long" || hash === "shorts")) return "all";
    return hash || "all";
  };

  const readQuickFromUrl = () => {
    if (!quick) return;
    const params = new URLSearchParams(location.search);
    const len = params.get("length") || "all";
    const set = params.get("setting") || "all";
    length = lengths.has(len) ? len : "all";
    setting = settings.has(set) ? set : "all";
    const hash = location.hash.replace("#", "");
    if (hash === "rain" || hash === "sea" || hash === "train" || hash === "snow") setting = hash;
    if (hash === "long") length = "long";
    if (hash === "shorts") length = "short";
  };

  const writeUrl = () => {
    const theme = themeFromHash();
    let hash = !theme || theme === "all" || theme === "places" ? (location.hash === "#places" ? "#places" : "") : `#${theme}`;
    if (quick && hash === "#long" && length !== "long") hash = "";
    const params = new URLSearchParams();
    if (select?.value) params.set("place", select.value);
    if (quick && length !== "all") params.set("length", length);
    if (quick && setting !== "all") params.set("setting", setting);
    const query = params.toString() ? `?${params.toString()}` : "";
    history.replaceState(null, "", `${location.pathname}${query}${hash}`);
  };

  const apply = () => {
    const theme = themeFromHash();
    const place = select?.value ?? "";
    let visible = 0;
    document.querySelectorAll<HTMLElement>("[data-place-group]").forEach((group) => {
      const groupCards = group.querySelectorAll<HTMLElement>("[data-kind]");
      groupCards.forEach((card) => {
        const kind = card.dataset.kind || "";
        const themes = (card.dataset.themes || "").split(/\s+/);
        const cardPlace = card.dataset.place || "";
        let show = true;
        if (theme === "shorts") show = kind === "short";
        else if (theme === "long") show = kind === "compilation";
        else if (theme !== "all" && theme !== "places") show = themes.includes(theme);
        if (place && cardPlace !== place) show = false;
        if (quick && length !== "all" && (card.dataset.length || "") !== length) show = false;
        if (quick && setting !== "all" && !(card.dataset.setting || "").split(/\s+/).includes(setting)) show = false;
        card.hidden = !show;
        if (show) visible += 1;
      });
      group.hidden = ![...groupCards].some((card) => !card.hidden);
    });
    const rawHash = location.hash.replace("#", "");
    document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
      const name = button.dataset.filter || "all";
      let on = name === theme || (theme === "places" && name === "all");
      if (quick && name === "all" && (["rain", "sea", "train", "snow"].includes(setting) || length === "long")) on = false;
      if (quick && (name === "rain" || name === "sea" || name === "train" || name === "snow")) on = setting === name;
      if (quick && name === "long") on = length === "long" || rawHash === "long";
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (quick) {
      quick.querySelectorAll<HTMLButtonElement>("[data-length-filter]").forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.lengthFilter === length ? "true" : "false");
      });
      quick.querySelectorAll<HTMLButtonElement>("[data-setting-filter]").forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.settingFilter === setting ? "true" : "false");
      });
      const count = quick.querySelector<HTMLElement>("[data-filter-count]");
      if (count) count.textContent = visible === 0 ? `No nights match. Showing 0 of ${total} nights` : `Showing ${visible} of ${total} nights`;
      const reset = quick.querySelector<HTMLButtonElement>("[data-show-all]");
      const filtered = length !== "all" || setting !== "all" || Boolean(place) || (theme !== "all" && theme !== "places" && theme !== "");
      if (reset) {
        reset.setAttribute("aria-hidden", filtered ? "false" : "true");
        reset.tabIndex = filtered ? 0 : -1;
      }
    }
    const empty = document.querySelector<HTMLElement>("[data-catalogue-empty]");
    if (empty) empty.hidden = visible > 0;
  };

  bar.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.filter || "all";
      if (quick && (name === "rain" || name === "sea" || name === "train" || name === "snow")) setting = name;
      if (quick && name === "long") length = "long";
      if (quick && name === "all") {
        if (setting === "rain" || setting === "sea" || setting === "train" || setting === "snow") setting = "all";
        if (length === "long") length = "all";
      }
      const hash = name === "all" || (quick && name !== "shorts") ? "" : `#${name}`;
      const params = new URLSearchParams();
      if (select?.value) params.set("place", select.value);
      if (quick && length !== "all") params.set("length", length);
      if (quick && setting !== "all") params.set("setting", setting);
      const query = params.toString() ? `?${params.toString()}` : "";
      history.replaceState(null, "", `${location.pathname}${query}${hash}`);
      apply();
    });
  });

  select?.addEventListener("change", () => {
    writeUrl();
    apply();
  });

  quick?.querySelectorAll<HTMLButtonElement>("[data-length-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      length = button.dataset.lengthFilter || "all";
      writeUrl();
      apply();
    });
  });
  quick?.querySelectorAll<HTMLButtonElement>("[data-setting-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      setting = button.dataset.settingFilter || "all";
      const hash = location.hash.replace("#", "");
      if (hash === "rain" || hash === "sea" || hash === "train" || hash === "snow") history.replaceState(null, "", `${location.pathname}${location.search}`);
      writeUrl();
      apply();
    });
  });
  quick?.querySelector<HTMLButtonElement>("[data-show-all]")?.addEventListener("click", () => {
    length = "all";
    setting = "all";
    if (select) select.value = "";
    const keepPlaces = location.hash === "#places" ? "#places" : "";
    history.replaceState(null, "", `${location.pathname}${keepPlaces}`);
    apply();
  });

  const initial = new URLSearchParams(location.search).get("place");
  if (select && initial && [...select.options].some((option) => option.value === initial)) {
    select.value = initial;
  }
  readQuickFromUrl();
  apply();
  window.addEventListener("hashchange", () => {
    readQuickFromUrl();
    apply();
  });
  window.addEventListener("popstate", () => {
    readQuickFromUrl();
    apply();
  });
}

async function copyShareLink(button: HTMLButtonElement, value: string) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-999px";
    document.body.append(field);
    field.select();
    document.execCommand("copy");
    field.remove();
  }
  const note = button.parentElement?.querySelector<HTMLElement>("[data-share-note]");
  if (note) {
    note.hidden = false;
    window.setTimeout(() => {
      note.hidden = true;
    }, 1600);
  }
}

function bindShare() {
  document.querySelectorAll<HTMLButtonElement>("[data-send]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", async () => {
      const title = button.dataset.shareTitle || document.title;
      const text = button.dataset.shareText || "";
      const url = button.dataset.shareUrl || location.href;
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title, text, url });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      await copyShareLink(button, `${text} ${url}`.trim());
    });
  });
}

function nextCadence(): Date | undefined {
  const zone = "America/New_York";
  const now = Date.now();
  // Mon/Tue/Fri ET until 31.12.2026, then Mon/Fri ET (2 nights/week from 1.1.2027).
  const wantedFor = (year: number) => (year >= 2027 ? new Set([1, 5]) : new Set([1, 2, 5]));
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
    if (!wantedFor(year).has(weekday)) continue;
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
    node.textContent = ` (that's ${local} where you are) `;
  });
}

function bindPreview() {
  document.querySelectorAll<HTMLButtonElement>("[data-preview]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", () => {
      const root = button.closest("[data-preview-root]");
      const embed = root?.querySelector<HTMLElement>("[data-youtube]");
      if (!embed) return;
      embed.dataset.previewSeconds = button.dataset.preview || "30";
      const keep = root?.querySelector<HTMLElement>("[data-keep-listening]");
      if (keep) keep.hidden = true;
      const playing = (embed as HTMLElement & { __sgsPlayer?: Player }).__sgsPlayer;
      if (playing) {
        try {
          playing.seekTo(0, true);
          playing.setVolume(100);
          playing.playVideo();
        } catch {
          /* the ready handler schedules the thirty seconds */
        }
        embed.dispatchEvent(new Event("sgs-reschedule"));
        return;
      }
      embed.dispatchEvent(new Event("sgs-preview"));
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-keep-listening]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", () => {
      const embed = button.closest("[data-preview-root]")?.querySelector<HTMLElement>("[data-youtube]");
      const playing = (embed as (HTMLElement & { __sgsPlayer?: Player }) | null | undefined)?.__sgsPlayer;
      if (embed) embed.dataset.previewSeconds = "";
      try {
        playing?.setVolume(100);
        playing?.playVideo();
      } catch {
        /* leave the picture as it is */
      }
      button.hidden = true;
    });
  });
}

function bindRain() {
  const button = document.querySelector<HTMLButtonElement>("[data-rain]");
  if (!button || button.dataset.bound === "1") return;
  button.dataset.bound = "1";
  const key = "sgs-rain";
  let audio: { context: AudioContext; source: AudioBufferSourceNode } | null = null;
  const saved = (() => {
    try {
      return localStorage.getItem(key) === "on";
    } catch {
      return false;
    }
  })();
  button.setAttribute("aria-pressed", saved ? "true" : "false");
  if (saved) {
    button.setAttribute("aria-label", "Turn the soft rain off");
    const savedText = button.querySelector(".tool-label");
    if (savedText) savedText.textContent = "Rain off";
  }

  const stop = () => {
    try {
      audio?.source.stop();
      void audio?.context.close();
    } catch {
      /* already quiet */
    }
    audio = null;
  };

  const start = () => {
    if (audio) return;
    const context = new AudioContext();
    const length = context.sampleRate * 3;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let index = 0; index < length; index += 1) {
      const white = Math.random() * 2 - 1;
      brown = (brown + white * 0.02) / 1.02;
      data[index] = brown * 3.2 + white * 0.08;
    }
    let peak = 0.001;
    for (let index = 0; index < length; index += 1) peak = Math.max(peak, Math.abs(data[index]));
    for (let index = 0; index < length; index += 1) data[index] /= peak;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const highpass = context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 220;
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 1600;
    const gain = context.createGain();
    gain.gain.value = 0.035;
    source.connect(highpass).connect(lowpass).connect(gain).connect(context.destination);
    source.start();
    audio = { context, source };
  };

  const setOn = (on: boolean) => {
    button.setAttribute("aria-pressed", on ? "true" : "false");
    const rainLabel = on ? "Rain off" : "Soft rain";
    button.setAttribute("aria-label", on ? "Turn the soft rain off" : "Soft rain while you read");
    const rainText = button.querySelector(".tool-label");
    if (rainText) rainText.textContent = rainLabel;
    try {
      localStorage.setItem(key, on ? "on" : "off");
    } catch {
      /* private mode */
    }
    if (on) start();
    else stop();
  };

  button.addEventListener("click", () => {
    setOn(button.getAttribute("aria-pressed") !== "true");
  });
  if (saved) {
    const resume = () => {
      if (button.getAttribute("aria-pressed") === "true") start();
      window.removeEventListener("pointerdown", resume);
    };
    window.addEventListener("pointerdown", resume);
  }
}

const rainDrawers: Array<() => boolean> = [];
let motionQueued = false;
let motionLive = false;
let scrollDirty = true;

function paintMotion() {
  const reduced =
    document.documentElement.classList.contains("cinema-static") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const y = window.scrollY;
  document.documentElement.classList.toggle("header-solid", y > 36);
  const root = document.querySelector<HTMLElement>("[data-cinema]");
  if (root && !reduced) {
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    let progress = 0;
    if (mobile) {
      const card = document.getElementById("tonight");
      const span = Math.max((card?.offsetTop || 0) - root.offsetTop, 1);
      const scrolled = Math.min(Math.max(y - root.offsetTop, 0), span);
      progress = scrolled / span;
    } else {
      const track = root.querySelector<HTMLElement>(".cinema-track");
      const total = (track?.offsetHeight || 0) - window.innerHeight;
      const scrolled = Math.min(Math.max(-(track?.getBoundingClientRect().top || 0), 0), Math.max(total, 0));
      progress = total > 0 ? scrolled / total : 1;
    }
    root.style.setProperty("--p", progress.toFixed(3));
  }
  const viewHeight = window.innerHeight || 1;
  document.querySelectorAll<HTMLElement>("[data-night-scene]").forEach((scene) => {
    const rect = scene.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > viewHeight) return;
    const progress = Math.min(1, Math.max(0, (120 - rect.top) / (rect.height || 1)));
    scene.style.setProperty("--p", progress.toFixed(3));
  });
  if (!reduced) {
    document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((node) => {
      const depth = Number(node.dataset.parallax || "0.04");
      node.style.transform = `translate3d(0, ${Math.round(y * depth)}px, 0)`;
    });
    document.querySelectorAll<HTMLElement>("[data-depth]").forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewHeight) return;
      const center = (rect.top + rect.height / 2) / viewHeight;
      const shift = Math.max(-12, Math.min(12, (0.5 - center) * 18));
      node.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.035)`;
    });
  }
}

function motionFrame() {
  motionQueued = false;
  if (scrollDirty) {
    paintMotion();
    scrollDirty = false;
  }
  let rainOn = false;
  for (const draw of rainDrawers) {
    if (draw()) rainOn = true;
  }
  if (rainOn) {
    motionLive = true;
    requestAnimationFrame(motionFrame);
    return;
  }
  motionLive = false;
}

function requestMotion() {
  scrollDirty = true;
  if (motionQueued || motionLive) return;
  motionQueued = true;
  requestAnimationFrame(motionFrame);
}

function bindMotion() {
  if (!document.querySelector("[data-cinema]")) return;
  const hero = new Image();
  hero.src = (window.matchMedia("(min-width: 1100px)").matches ||
      window.matchMedia("(min-resolution: 2dppx)").matches)
    ? "/images/street/street-1280.avif"
    : "/images/street/street-960.avif";
  hero.decode?.().catch(() => undefined);
  window.addEventListener("scroll", requestMotion, { passive: true });
  window.addEventListener("blur", () => {
    if (document.activeElement instanceof HTMLIFrameElement) silenceReadingRain();
  });
  requestMotion();
}

function bindPlayTonight() {
  const button = document.querySelector<HTMLButtonElement>("[data-play-tonight]");
  if (!button) return;
  button.addEventListener("click", () => {
    const tonight = document.getElementById("tonight");
    tonight?.scrollIntoView({ behavior: "smooth", block: "center" });
    const poster = tonight?.querySelector<HTMLButtonElement>(".play-poster");
    if (poster) {
      window.setTimeout(() => poster.click(), 350);
      silenceReadingRain();
      return;
    }
    const iframe = tonight?.querySelector("iframe");
    if (!iframe) return;
    if (!iframe.id) iframe.id = "yt-tonight";
    const command = () => {
      iframe.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "playVideo", args: [], id: iframe.id, channel: "widget" }),
        "*",
      );
    };
    iframe.contentWindow?.postMessage(
      JSON.stringify({ event: "listening", id: iframe.id, channel: "widget" }),
      "*",
    );
    command();
    window.setTimeout(command, 400);
    silenceReadingRain();
  });
}

function markReadyFrames() {
  document.querySelectorAll<HTMLIFrameElement>("iframe").forEach((iframe) => {
    const frame = iframe.closest(".embed-frame");
    if (!frame) return;
    const ready = () => frame.classList.add("is-ready");
    if (iframe.dataset.readyBound === "1") return;
    iframe.dataset.readyBound = "1";
    iframe.addEventListener("load", ready);
    window.setTimeout(ready, 1600);
  });
}

function watchEmbedPlay() {
  const frames = [...document.querySelectorAll<HTMLIFrameElement>("iframe")];
  frames.forEach((iframe, index) => {
    if (!iframe.src.includes("youtube")) return;
    if (!iframe.id) iframe.id = `yt-${index}`;
    const listen = () => {
      iframe.contentWindow?.postMessage(
        JSON.stringify({ event: "listening", id: iframe.id, channel: "widget" }),
        "*",
      );
    };
    iframe.addEventListener("load", listen);
  });
  window.addEventListener("message", (event) => {
    const origin = String(event.origin);
    if (!origin.endsWith("youtube.com") && !origin.endsWith("youtube-nocookie.com")) return;
    let data: { event?: string; info?: number | { playerState?: number } } | null = null;
    if (typeof event.data === "string") {
      try {
        data = JSON.parse(event.data) as typeof data;
      } catch {
        return;
      }
    } else if (event.data && typeof event.data === "object") {
      data = event.data as typeof data;
    }
    if (!data) return;
    const state = data.event === "onStateChange" ? data.info : data.info && typeof data.info === "object" ? data.info.playerState : undefined;
    if (state === 1) silenceReadingRain();
  });
}

function bindCanvasRain() {
  if (document.documentElement.classList.contains("cinema-static")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const mobile = window.matchMedia("(max-width: 720px)").matches;
  const dpr = Math.min(mobile ? 1 : 1.5, Math.max(1, window.devicePixelRatio || 1));
  const count = mobile ? 18 : 36;
  document.querySelectorAll<HTMLCanvasElement>("[data-rain-canvas]").forEach((canvas) => {
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;
    let width = 0;
    let height = 0;
    let visible = false;
    const drops = Array.from({ length: count }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      speed: index % 3 === 0 ? 1.15 : 0.62,
      splash: 0,
    }));
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      width = nextWidth;
      height = nextHeight;
    };
    resize();
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestMotion();
    }).observe(canvas);
    rainDrawers.push(() => {
      if (!visible || width < 2) return false;
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      for (const drop of drops) {
        drop.y += 0.011 * drop.speed;
        if (drop.y > 0.84) {
          drop.splash = 3;
          drop.y = Math.random() * 0.12;
          drop.x = Math.random();
        }
        const x = drop.x * width;
        const y = drop.y * height;
        context.strokeStyle = drop.speed > 1 ? "rgba(241,227,200,0.32)" : "rgba(241,227,200,0.16)";
        context.lineWidth = drop.speed * dpr;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x - drop.speed * dpr, y + 9 * drop.speed * dpr);
        context.stroke();
        if (drop.splash > 0) {
          context.globalAlpha = drop.splash / 5;
          context.beginPath();
          context.ellipse(x, height * 0.82, 2.4 * drop.speed * dpr, dpr, 0, 0, Math.PI * 2);
          context.stroke();
          context.globalAlpha = 1;
          drop.splash -= 1;
        }
      }
      return true;
    });
  });
}

function bindReveal() {
  const nodes = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
  if (!nodes.length) return;
  const reduced =
    document.documentElement.classList.contains("cinema-static") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );
  nodes.forEach((node) => observer.observe(node));
}

function legacyCopy(value: string): boolean {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.left = "-999px";
  document.body.append(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

async function copyText(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to the older copy method.
    }
  }
  return legacyCopy(value);
}

function showCopyFallback(button: HTMLButtonElement) {
  const fallback = button.closest(".share-block")?.querySelector<HTMLElement>("[data-copy-fallback]");
  const field = fallback?.querySelector<HTMLInputElement>("[data-copy-field]");
  if (!fallback || !field) return;
  fallback.hidden = false;
  field.focus();
  field.select();
}

function bindCopy() {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", async () => {
      const value = button.dataset.copyValue || "";
      const previous = button.dataset.copyLabel ?? button.textContent ?? "Copy link";
      button.dataset.copyLabel = previous;
      if (await copyText(value)) {
        button.textContent = "Copied";
        window.setTimeout(() => {
          button.textContent = previous;
        }, 1600);
        return;
      }
      showCopyFallback(button);
    });
  });
}

type ChooserItem = { slug: string; title: string; place: string | null; themes: string[]; kind: string };

function bindChooser() {
  const data = document.getElementById("chooser-data");
  const results = document.querySelector<HTMLElement>("[data-chooser-results]");
  if (!data || !results) return;
  let items: ChooserItem[] = [];
  try {
    items = JSON.parse(data.textContent || "[]") as ChooserItem[];
  } catch {
    return;
  }
  const poolFor = (mood: string) => {
    if (mood === "compilations") return items.filter((item) => item.kind === "compilation");
    const theme = mood === "sea" ? "sea" : mood === "library" ? "library" : mood;
    return items.filter((item) => item.kind !== "short" && item.themes.includes(theme));
  };
  document.querySelectorAll<HTMLButtonElement>("[data-mood]").forEach((button) => {
    button.addEventListener("click", () => {
      const mood = button.dataset.mood || "";
      document.querySelectorAll<HTMLButtonElement>("[data-mood]").forEach((other) => {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      if (mood === "surprise") {
        const nights = items.filter((item) => item.kind === "night");
        const pick = nights[Math.floor(Math.random() * nights.length)];
        if (pick) location.href = `/nights/${pick.slug}/`;
        return;
      }
      const pool = poolFor(mood).slice(0, 6);
      results.replaceChildren();
      const playlist = button.dataset.playlist;
      if (playlist) {
        const row = document.createElement("li");
        const link = document.createElement("a");
        link.href = playlist;
        link.rel = "noopener noreferrer";
        link.textContent = "See the full playlist on YouTube";
        row.append(link);
        results.append(row);
      }
      if (!pool.length) {
        const empty = document.createElement("li");
        empty.textContent = "Nothing in this mood on the site yet.";
        results.append(empty);
        return;
      }
      for (const item of pool) {
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = `/nights/${item.slug}/`;
        link.textContent = item.place ? `${item.place} — ${item.title}` : item.title;
        li.append(link);
        results.append(li);
      }
    });
  });
}

function bindCinema() {
  const root = document.querySelector<HTMLElement>("[data-cinema]");
  const skip = document.querySelector<HTMLAnchorElement>("[data-skip-cinema]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const arrive = () => {
    if (!root) {
      document.getElementById("tonight")?.scrollIntoView();
      return;
    }
    const top = root.offsetTop + root.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
    document.getElementById("tonight")?.focus();
  };
  skip?.addEventListener("click", (event) => {
    event.preventDefault();
    arrive();
  });
}

function bindTimerToggle() {
  document.querySelectorAll<HTMLButtonElement>("[data-timer-toggle]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", () => {
      const panel = button.parentElement?.querySelector<HTMLElement>("[data-timer-panel]");
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", open ? "true" : "false");
      panel?.classList.toggle("is-open", open);
    });
  });
}

/** Night pages: the "Play this night" button beside the title starts the player below. */
function bindPlayHere() {
  document.querySelectorAll<HTMLButtonElement>("[data-play-here]").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.querySelector<HTMLElement>(".listen-panel");
      const poster = panel?.querySelector<HTMLButtonElement>(".play-poster");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      panel?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      if (poster) {
        window.setTimeout(() => poster.click(), reduce ? 0 : 350);
        silenceReadingRain();
        return;
      }
      const iframe = panel?.querySelector("iframe");
      if (!iframe) return;
      if (!iframe.id) iframe.id = "yt-night";
      iframe.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: iframe.id, channel: "widget" }), "*");
      iframe.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "playVideo", args: [], id: iframe.id, channel: "widget" }),
        "*",
      );
    });
  });
}

bindPreview();
bindRain();
bindCopy();
bindLights();
document.querySelectorAll<HTMLElement>("[data-youtube]").forEach(bindPlayer);
bindCatalogue();
bindShare();
bindReveal();
bindCadence();
bindChooser();
bindTimerToggle();
bindCinema();
bindCanvasRain();
bindMotion();
watchEmbedPlay();
bindPlayTonight();
bindPlayHere();
markReadyFrames();
