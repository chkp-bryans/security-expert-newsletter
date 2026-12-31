const issues = [
  { id: "2026-12-15", title: "December 15, 2026" },
  { id: "2026-12-01", title: "December 1, 2026 (updated)" },
  { id: "2026-11-15", title: "November 15, 2026" },
  { id: "2026-11-01", title: "November 1, 2026" }
];

const issueText = new Map();
function loadIssue(issue) {
  if (!issueText.has(issue.id)) {
    const request = fetch(`issues/${issue.id}.txt`).then((response) => {
      if (!response.ok) throw new Error(`Could not load ${issue.title}`);
      return response.text();
    }).catch((error) => {
      issueText.delete(issue.id);
      throw error;
    });
    issueText.set(issue.id, request);
  }
  return issueText.get(issue.id);
}

function appendLinkedText(element, text) {
  const urlPattern = /https?:\/\/[^\s<>]+/g;
  let start = 0;
  for (const match of text.matchAll(urlPattern)) {
    element.append(document.createTextNode(text.slice(start, match.index)));
    const link = document.createElement("a");
    link.href = match[0];
    link.textContent = match[0];
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    element.append(link);
    start = match.index + match[0].length;
  }
  element.append(document.createTextNode(text.slice(start)));
}

const issueContent = document.getElementById("issueContent");
if (issueContent) {
  const issue = issues.find((item) => item.id === new URLSearchParams(location.search).get("issue"));
  const title = document.getElementById("issueTitle");
  if (!issue) {
    title.textContent = "Issue not found";
    issueContent.textContent = "Choose an issue from the archive.";
  } else {
    title.textContent = issue.title;
    document.title = `${issue.title} | Security Expert Newsletter`;
    loadIssue(issue).then((text) => {
      const fragment = document.createDocumentFragment();
      text.split(/\r?\n/).forEach((line, index) => {
        const row = document.createElement("div");
        row.id = `line-${index + 1}`;
        appendLinkedText(row, line);
        fragment.append(row);
      });
      issueContent.replaceChildren(fragment);
      if (/^#line-\d+$/.test(location.hash)) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      }
    }).catch(() => {
      issueContent.textContent = "This issue could not be loaded. Please try again.";
    });
  }
}

const searchToggle = document.getElementById("searchToggle");
const searchDialog = document.getElementById("searchDialog");
const searchInput = document.getElementById("searchInput");
const searchStatus = document.getElementById("searchStatus");
const searchResults = document.getElementById("searchResults");
let searchVersion = 0;

searchToggle.addEventListener("click", () => {
  searchDialog.showModal();
  searchInput.focus();
});

searchResults.addEventListener("click", (event) => {
  if (event.target.closest("a")) searchDialog.close();
});

async function loadCurrentIssue() {
  if (!issueContent) return document;
  const response = await fetch("index.html");
  if (!response.ok) throw new Error("Could not load current issue");
  return new DOMParser().parseFromString(await response.text(), "text/html");
}

searchInput.addEventListener("input", async () => {
  const version = ++searchVersion;
  const terms = searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  searchResults.replaceChildren();
  if (!terms.length) {
    searchStatus.textContent = "Enter a search term.";
    return;
  }
  searchStatus.textContent = "Searching issues…";
  const loaded = await Promise.allSettled([loadCurrentIssue(), ...issues.map(loadIssue)]);
  if (version !== searchVersion) return;

  const matches = [];
  if (loaded[0].status === "fulfilled") {
    loaded[0].value.querySelectorAll("main section:not(#archive)").forEach((section) => {
      const lines = section.innerText || section.textContent;
      lines.split(/\n/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
        if (terms.every((term) => line.toLowerCase().includes(term))) {
          matches.push({ title: "January 1, 2027", text: line, href: `index.html#${section.id || "top"}` });
        }
      });
    });
  }
  issues.forEach((issue, index) => {
    const result = loaded[index + 1];
    if (result.status !== "fulfilled") return;
    result.value.split(/\r?\n/).forEach((line, lineIndex) => {
      if (terms.every((term) => line.toLowerCase().includes(term))) {
        matches.push({
          title: issue.title,
          text: line.trim(),
          href: `archive.html?issue=${issue.id}#line-${lineIndex + 1}`
        });
      }
    });
  });
  const failures = loaded.filter((result) => result.status === "rejected").length;
  const shown = matches.slice(0, 40);
  searchStatus.textContent = `${matches.length} matching lines${matches.length > shown.length ? `; showing ${shown.length}` : ""}.${failures ? ` ${failures} issue(s) could not be searched; try again.` : ""}`;
  shown.forEach((match) => {
    const link = document.createElement("a");
    link.href = match.href;
    const heading = document.createElement("strong");
    heading.textContent = match.title;
    const excerpt = document.createElement("span");
    const position = match.text.toLowerCase().indexOf(terms[0]);
    const start = Math.max(0, position - 65);
    excerpt.textContent = `${start ? "…" : ""}${match.text.slice(start, start + 220)}${match.text.length > start + 220 ? "…" : ""}`;
    link.append(heading, excerpt);
    searchResults.append(link);
  });
});
