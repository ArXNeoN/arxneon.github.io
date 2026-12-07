const browser = document.querySelector("#file-browser");
const folders = Array.from(document.querySelectorAll("[data-folder]"));
const folderLinks = browser.querySelectorAll(".folder-nav a");
const fileList = browser.querySelector(".file-list");
const preview = document.querySelector("#project-preview");
const previewBody = preview.querySelector(".preview-body");
const terminal = document.querySelector("#terminal");
const form = document.querySelector("#terminal-form");
const commandInput = document.querySelector("#command");
const output = document.querySelector("#terminal-output");
const terminalPath = document.querySelector("#terminal-path");
const files = new Map();
let activeFolder;
let restorePreview;

for (const folder of folders) {
  for (const article of folder.querySelectorAll("[data-file]")) {
    files.set(article.dataset.file, { article, folder });
  }
  folder.hidden = true;
}

function showPreview(article, trigger) {
  const placeholder = document.createComment("Project card position");
  article.before(placeholder);
  previewBody.append(article);
  preview.querySelector("#preview-title").textContent = article.querySelector("h3").textContent;
  restorePreview = () => {
    article.querySelector("video")?.pause();
    placeholder.replaceWith(article);
    trigger.focus({ preventScroll: true });
  };
  preview.showModal();
  previewBody.scrollTop = 0;
}

function selectFolder() {
  activeFolder = folders.find((folder) => `#${folder.id}` === location.hash) ?? folders[0];
  for (const link of folderLinks) {
    if (link.hash === `#${activeFolder.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }

  fileList.replaceChildren();
  for (const { article, folder } of files.values()) {
    if (folder !== activeFolder) continue;
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = article.querySelector("h3").textContent;
    button.addEventListener("click", () => showPreview(article, button));
    row.append(button);
    fileList.append(row);
  }
}

preview.querySelector("[data-close]").addEventListener("click", () => preview.close());
preview.addEventListener("close", () => restorePreview?.());
window.addEventListener("hashchange", selectFolder);
selectFolder();
browser.hidden = false;
terminal.hidden = false;

for (const button of document.querySelectorAll("[data-terminal]")) {
  button.addEventListener("click", () => commandInput.focus());
}

let currentDirectory;

function runCommand(command, argument) {
  const name = argument.replace(/\/$/, "");
  switch (command) {
    case "help":
      return "ls · cd software · cd web · cd video · cd ..\nview <project> · open <project> · whoami · clear";
    case "whoami":
      return "Mert K. — Web developer";
    case "ls":
      if (!currentDirectory) return folders.map((folder) => `${folder.dataset.folder}/`).join("  ");
      return Array.from(files).filter(([, file]) => file.folder === currentDirectory).map(([id]) => id).join("  ");
    case "cd": {
      if (!name || name === "~" || name === "..") {
        currentDirectory = undefined;
        terminalPath.textContent = "~";
        return "software/  web/  video/";
      }
      const folder = folders.find((item) => item.dataset.folder === name);
      if (!folder) return "Folder not found. Try ls.";
      currentDirectory = folder;
      terminalPath.textContent = `~/${name}`;
      location.hash = folder.id;
      return runCommand("ls", "");
    }
    case "open":
    case "view": {
      const file = files.get(name);
      if (!file) return "Project not found. Try ls inside a folder.";
      const demo = file.article.querySelector(".feature-links a, .project-body a");
      if (command === "open" && demo) window.location.assign(demo.href);
      else showPreview(file.article, commandInput);
      return `Opened ${file.article.querySelector("h3").textContent}.`;
    }
    default:
      return "Unknown command. Type help.";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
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
