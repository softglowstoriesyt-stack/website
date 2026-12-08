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

  button.addEventListener("click", async () => {
    const id = embed.dataset.youtube;
    if (!id) return;
    const title = button.dataset.title || "YouTube video";
    const mount = document.createElement("div");
    embed.replaceChildren(mount);
    await loadApi();
    if (!window.YT?.Player) return;
    player = new window.YT.Player(mount, {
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

function bindParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nodes = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
  if (!nodes.length) return;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    for (const node of nodes) {
      const depth = Number(node.dataset.parallax || "0.04");
      node.style.transform = `translate3d(0, ${Math.round(y * depth)}px, 0)`;
    }
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
}

function bindHeader() {
  const apply = () => {
    document.documentElement.classList.toggle("header-solid", window.scrollY > 36);
    document.querySelectorAll<HTMLElement>("[data-night-scene]").forEach((scene) => {
      const rect = scene.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (120 - rect.top) / (rect.height || 1)));
      scene.style.setProperty("--p", progress.toFixed(3));
    });
  };
  apply();
  window.addEventListener("scroll", apply, { passive: true });
  window.addEventListener("blur", () => {
    if (document.activeElement instanceof HTMLIFrameElement) silenceReadingRain();
  });
}

function bindCanvasRain() {
  if (document.documentElement.classList.contains("cinema-static")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll<HTMLCanvasElement>("[data-rain-canvas]").forEach((canvas) => {
    const context = canvas.getContext("2d");
    if (!context) return;
    const drops = Array.from({ length: 90 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      z: index % 4 === 0 ? 1.6 : 0.7,
      splash: 0,
    }));
    let running = false;
    let last = 0;
    const draw = (time: number) => {
      if (!running) return;
      if (time - last < 16) {
        requestAnimationFrame(draw);
        return;
      }
      last = time;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      context.clearRect(0, 0, width, height);
      for (const drop of drops) {
        drop.y += 0.004 * drop.z;
        if (drop.y > 0.78) {
          drop.splash = 6;
          drop.y = Math.random() * 0.2;
          drop.x = Math.random();
        }
        context.strokeStyle = `rgba(241, 227, 200, ${0.15 + drop.z * 0.12})`;
        context.lineWidth = drop.z;
        context.beginPath();
        context.moveTo(drop.x * width, drop.y * height);
        context.lineTo(drop.x * width - drop.z, drop.y * height + 8 * drop.z);
        context.stroke();
        if (drop.splash > 0) {
          context.globalAlpha = drop.splash / 8;
          context.beginPath();
          context.ellipse(drop.x * width, height * 0.78, 3 * drop.z, 1.2, 0, 0, Math.PI * 2);
          context.stroke();
          context.globalAlpha = 1;
          drop.splash -= 1;
        }
      }
      requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running) requestAnimationFrame(draw);
    });
    observer.observe(canvas);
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

function bindCopy() {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", async () => {
      const value = button.dataset.copyValue || "";
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        return;
      }
      const previous = button.textContent;
      button.textContent = "Copied";
      window.setTimeout(() => {
        button.textContent = previous;
      }, 1400);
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
  if (!root || reduced || document.documentElement.classList.contains("cinema-static")) return;
  let ticking = false;
  const update = () => {
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    let progress = 0;
    if (mobile) {
      const card = document.getElementById("tonight");
      const span = Math.max((card?.offsetTop || 0) - root.offsetTop, 1);
      const scrolled = Math.min(Math.max(window.scrollY - root.offsetTop, 0), span);
      progress = scrolled / span;
    } else {
      const track = root.querySelector<HTMLElement>(".cinema-track");
      const total = (track?.offsetHeight || 0) - window.innerHeight;
      const scrolled = Math.min(Math.max(-(track?.getBoundingClientRect().top || 0), 0), Math.max(total, 0));
      progress = total > 0 ? scrolled / total : 1;
    }
    root.style.setProperty("--p", progress.toFixed(4));
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  update();
}

function bindDepth() {
  if (document.documentElement.classList.contains("cinema-static")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nodes = [...document.querySelectorAll<HTMLElement>("[data-depth]")];
  if (!nodes.length) return;
  let ticking = false;
  const update = () => {
    const height = window.innerHeight || 1;
    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      const center = (rect.top + rect.height / 2) / height;
      const shift = Math.max(-12, Math.min(12, (0.5 - center) * 18));
      node.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.035)`;
    }
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  update();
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

bindPreview();
bindRain();
bindParallax();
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
bindDepth();
bindHeader();
bindCanvasRain();
