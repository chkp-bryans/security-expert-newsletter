const topicRoot = document.getElementById("topics");
const searchDialog = document.getElementById("searchDialog");
const searchInput = document.getElementById("searchInput");
const searchStatus = document.getElementById("searchStatus");
const searchResults = document.getElementById("searchResults");

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${value}T12:00:00Z`));
}

function isPastEvent(item) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return item.eventDate < today;
}

function makeCard(item, isProduct) {
  const card = element("article", "content-card");
  card.id = item.id;
  const body = element("div", "card-body");
  const category = element("p", "card-category", item.category);
  const title = element(isProduct ? "h4" : "h3", "", item.title);
  const description = element("p", "card-summary", item.summary);
  const meta = element("p", "card-meta");
  const time = element("time", "", `Issue: ${formatDate(item.date)}`);
  time.dateTime = item.date;
  meta.append(time);
  if (item.eventDate) {
    const event = element("p", "event-date", `${isPastEvent(item) ? "Past event" : "Upcoming"} · ${item.eventLabel}`);
    body.append(category, event, title, description, meta);
  } else {
    body.append(category, title, description, meta);
  }
  if (item.url) {
    const link = element("a", "card-link", `${item.linkLabel || "Read more"} ↗`);
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    body.append(link);
  }
  card.append(body);
  if (item.image) {
    const image = element("img", "card-image");
    image.src = item.image;
    image.alt = item.alt;
    image.loading = "lazy";
    card.append(image);
  }
  return card;
}

function renderItems(items, topicId) {
  const container = document.createDocumentFragment();
  if (topicId === "products") {
    const groups = new Map();
    items.forEach((item) => {
      if (!groups.has(item.category)) groups.set(item.category, []);
      groups.get(item.category).push(item);
    });
    groups.forEach((group, category) => {
      const wrapper = element("div", "product-group");
      const grid = element("div", "card-grid");
      group.forEach((item) => grid.append(makeCard(item, true)));
      wrapper.append(element("h3", "", category), grid);
      container.append(wrapper);
    });
  } else {
    const grid = element("div", "card-grid");
    if (!items.length) grid.append(element("p", "empty-message", "No upcoming events in these newsletter issues."));
    items.forEach((item) => grid.append(makeCard(item, false)));
    container.append(grid);
  }
  return container;
}

briefing.forEach((topic) => {
  const section = element("section", `section section-${topic.id}`);
  section.id = topic.id;
  const heading = element("div", "section-heading");
  const headingCopy = document.createElement("div");
  headingCopy.append(element("p", "kicker", `${topic.number} / ${topic.label}`), element("h2", "", topic.title));
  heading.append(headingCopy, element("p", "section-description", topic.description));
  section.append(heading);
  const items = [...topic.items].sort((a, b) => b.date.localeCompare(a.date));
  let visible, older;
  if (topic.id === "events") {
    visible = items.filter((item) => !isPastEvent(item)).sort((a, b) => a.eventDate.localeCompare(b.eventDate));
    older = items.filter(isPastEvent).sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  } else {
    const newestCount = items.filter((item) => item.date === items[0].date).length;
    const visibleCount = Math.max(3, newestCount);
    visible = items.slice(0, visibleCount);
    older = items.slice(visibleCount);
  }
  if (topic.id === "support") {
    section.append(document.getElementById("supportSnapshot").content.cloneNode(true));
    visible = visible.filter((item) => item.id !== "release-snapshot" && item.id !== "release-table");
  }
  section.append(renderItems(visible, topic.id));
  if (older.length) {
    const details = element("details", "older-items");
    const summary = element("summary", "", topic.id === "events" ? `Past events (${older.length})` : `More ${topic.title.toLowerCase()} (${older.length})`);
    details.append(summary, renderItems(older, topic.id));
    section.append(details);
  }
  topicRoot.append(section);
});

document.getElementById("searchToggle").addEventListener("click", () => {
  searchDialog.showModal();
  searchInput.focus();
});

searchInput.addEventListener("input", () => {
  const terms = searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  searchResults.replaceChildren();
  if (!terms.length) {
    searchStatus.textContent = "Enter a search term.";
    return;
  }
  const matches = briefing.flatMap((topic) => topic.items
    .filter((item) => terms.every((term) => `${topic.title} ${item.category} ${item.title} ${item.summary} ${item.date} ${item.eventLabel || ""}`.toLowerCase().includes(term)))
    .map((item) => ({ topic, item })));
  searchStatus.textContent = `${matches.length} ${matches.length === 1 ? "result" : "results"}.`;
  matches.forEach(({ topic, item }) => {
    const link = element("a", "search-result");
    link.href = `#${item.id}`;
    link.append(element("strong", "", item.title), element("span", "", `${topic.title} · ${formatDate(item.date)} — ${item.summary}`));
    searchResults.append(link);
  });
});

searchResults.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  const target = document.getElementById(link.hash.slice(1));
  const details = target?.closest("details");
  if (details) details.open = true;
  searchDialog.close();
});

if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  const details = target?.closest("details");
  if (details) details.open = true;
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}
