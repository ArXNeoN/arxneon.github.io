const tabList = document.querySelector(".workspace-tabs");
const tabs = Array.from(tabList.querySelectorAll("a"));
const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
const folders = panels.filter((panel) => panel.hasAttribute("data-folder"));
const files = new Map(
  folders.flatMap((folder) =>
    Array.from(folder.querySelectorAll("[data-file]"), (article) => [
      article.dataset.file, { article, folder }
    ])
  )
);
const form = document.querySelector("#terminal-form");
const commandInput = document.querySelector("#command");
const output = document.querySelector("#terminal-output");
const terminalPath = document.querySelector("#terminal-path");
const expandedVideo = document.querySelector(".expanded-video");
const expandedVideoContent = expandedVideo.querySelector(".expanded-video-content");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sectionBoot = document.createElement("pre");
sectionBoot.className = "section-boot";
sectionBoot.setAttribute("aria-hidden", "true");
let currentDirectory;
let startupTimer;
let started = false;
let activeTab;
let stopSectionBoot = () => {};
const directoryNames = folders.map((folder) => `${folder.dataset.folder}/`).join("  ");
const startup = [
  "mert@studio:~$ whoami",
  "Mert K. — Web developer",
  "",
  "mert@studio:~$ ls",
  directoryNames,
  "",
  "mert@studio:~/software/logtally$ node cli.js --min-status 400 sample.jsonl",
  "Requests: 3  Server errors: 2  Invalid lines: 1",
  "",
  "Type help to see available commands."
].join("\n");

function finishStartup() {
  if (startupTimer === undefined) return;
  clearTimeout(startupTimer);
  startupTimer = undefined;
  output.textContent = startup;
  output.setAttribute("aria-live", "polite");
}

function startTerminal() {
  if (started) return;
  started = true;
  if (reducedMotion.matches) {
    output.textContent = startup;
    return;
  }

  output.setAttribute("aria-live", "off");
  let offset = 0;
  function typeNext() {
    offset = Math.min(offset + 2, startup.length);
    output.textContent = startup.slice(0, offset);
    if (offset < startup.length) startupTimer = setTimeout(typeNext, 18);
    else finishStartup();
  }
  typeNext();
}

function playSectionBoot(panel, afterReveal) {
  if (reducedMotion.matches) {
    afterReveal?.();
    return;
  }

  const command = `mert@studio:~$ ls ~/portfolio/${panel.dataset.folder}`;
  const entries = Array.from(panel.querySelectorAll("[data-file]"), (article) => article.dataset.file);
  let offset = 0;
  let timer;
  panel.prepend(sectionBoot);
  panel.classList.add("is-loading");
  panel.setAttribute("aria-busy", "true");

  stopSectionBoot = () => {
    clearTimeout(timer);
    sectionBoot.remove();
    sectionBoot.textContent = "";
    panel.classList.remove("is-loading");
    panel.removeAttribute("aria-busy");
    stopSectionBoot = () => {};
  };

  function typeNext() {
    offset = Math.min(offset + 2, command.length);
    sectionBoot.textContent = command.slice(0, offset);
    if (offset < command.length) {
      timer = setTimeout(typeNext, 19);
    } else {
      sectionBoot.textContent += `\n${entries.join("  ")}`;
      timer = setTimeout(() => {
        stopSectionBoot();
        afterReveal?.();
      }, 220);
    }
  }
  typeNext();
}

function selectTab(tab, afterReveal) {
  if (tab === activeTab) return;
  if (expandedVideo.open) expandedVideo.close();
  stopSectionBoot();
  activeTab = tab;
  tabs.forEach((item, index) => {
    const active = item === tab;
    const panel = panels[index];
    if (!active && !panel.hidden) {
      for (const video of panel.querySelectorAll("video")) {
        if (!video.paused) video.pause();
      }
    }
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
  });
  if (tab.hash === "#terminal") startTerminal();
  else {
    finishStartup();
    playSectionBoot(panels[tabs.indexOf(tab)], afterReveal);
  }
}

function openTab(tab, afterReveal) {
  if (location.hash !== tab.hash) history.pushState(null, "", tab.hash);
  selectTab(tab, afterReveal);
}

function readLocation() {
  if (location.hash === "#workspace" && tabs.some((tab) => tab.getAttribute("aria-selected") === "true")) return;
  selectTab(tabs.find((tab) => tab.hash === location.hash) ?? tabs[0]);
}

tabList.setAttribute("role", "tablist");
tabs.forEach((tab, index) => {
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panels[index].id);
  panels[index].setAttribute("role", "tabpanel");
  panels[index].setAttribute("aria-labelledby", tab.id);
  panels[index].tabIndex = 0;
  tab.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openTab(tab);
  });
  tab.addEventListener("keydown", (event) => {
    const indices = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (event.key === " ") {
      event.preventDefault();
      openTab(tab);
    } else if (Object.hasOwn(indices, event.key)) {
      event.preventDefault();
      const target = tabs[indices[event.key]];
      openTab(target);
      target.focus();
    }
  });
});
window.addEventListener("hashchange", readLocation);
readLocation();

for (const player of document.querySelectorAll(".video-player")) {
  const video = player.querySelector("video");
  const actions = player.querySelector(".video-actions");
  const mute = actions.querySelector("[data-mute]");
  const fullscreen = actions.querySelector("[data-fullscreen]");

  function syncMuteLabel() {
    mute.textContent = video.muted || video.volume === 0 ? "Unmute" : "Mute";
  }

  mute.addEventListener("click", () => {
    const silent = video.muted || video.volume === 0;
    if (silent && video.volume === 0) video.volume = 1;
    video.muted = !silent;
    syncMuteLabel();
  });
  video.addEventListener("volumechange", syncMuteLabel);
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenEnabled && video.requestFullscreen) {
        await video.requestFullscreen();
        return;
      }
      if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
        return;
      }
    } catch {
      // Use the in-page player if browser fullscreen is blocked.
    }
    const card = player.parentElement;
    const placeholder = document.createComment("Video player position");
    player.before(placeholder);
    expandedVideoContent.append(player);
    fullscreen.hidden = true;
    expandedVideo.setAttribute("aria-label", card.querySelector("h3").textContent);
    expandedVideo.addEventListener("close", () => {
      placeholder.replaceWith(player);
      fullscreen.hidden = false;
      if (card.closest("[hidden]")) video.pause();
      else fullscreen.focus({ preventScroll: true });
    }, { once: true });
    expandedVideo.showModal();
  });
  syncMuteLabel();
  actions.hidden = false;
}

function runCommand(command, argument) {
  const name = argument.replace(/\/$/, "");
  switch (command) {
    case "help":
      return "ls · cd software · cd web · cd video · cd ..\nview <project> · open <project> · whoami · clear";
    case "whoami":
      return "Mert K. — Web developer";
    case "ls":
      return currentDirectory
        ? Array.from(files).filter(([, file]) => file.folder === currentDirectory).map(([id]) => id).join("  ")
        : directoryNames;
    case "cd": {
      if (!name || name === "~" || name === "..") {
        currentDirectory = undefined;
        terminalPath.textContent = "~";
        return directoryNames;
      }
      const folder = folders.find((item) => item.dataset.folder === name);
      if (!folder) return "Folder not found. Try ls.";
      currentDirectory = folder;
      terminalPath.textContent = `~/${name}`;
      return runCommand("ls", "");
    }
    case "open":
    case "view": {
      const file = files.get(name);
      if (!file) return "Project not found. Try ls inside a folder.";
      const demo = file.article.querySelector(".project-body a");
      if (command === "open" && demo) {
        window.location.assign(demo.href);
      } else {
        openTab(tabs[panels.indexOf(file.folder)], () => file.article.focus());
      }
      return `Opened ${file.article.querySelector("h3").textContent}.`;
    }
    default:
      return "Unknown command. Type help.";
  }
}

commandInput.addEventListener("input", finishStartup);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  finishStartup();
  const input = commandInput.value.trim();
  commandInput.value = "";
  if (!input) return;
  if (input.toLowerCase() === "clear") {
    output.textContent = "";
    return;
  }
  const [command, ...args] = input.toLowerCase().split(/\s+/);
  const history = output.textContent.split("\n").slice(-22).join("\n");
  output.textContent = [history, `$ ${input}`, runCommand(command, args.join(" "))].filter(Boolean).join("\n");
  output.scrollTop = output.scrollHeight;
});
