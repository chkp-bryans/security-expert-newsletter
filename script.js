const searchToggle = document.getElementById("searchToggle");
const searchDialog = document.getElementById("searchDialog");
const searchInput = document.getElementById("searchInput");

searchToggle.addEventListener("click", () => {
  searchDialog.showModal();
  setTimeout(() => searchInput.focus(), 50);
});

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  document.querySelectorAll("main section, main article, main a.report-card").forEach((item) => {
    if (!query) {
      item.removeAttribute("data-search-hidden");
      item.style.opacity = "";
    } else if (item.textContent.toLowerCase().includes(query)) {
      item.style.opacity = "";
      item.removeAttribute("data-search-hidden");
    } else if (item.matches("article, a.report-card")) {
      item.style.opacity = ".18";
    }
  });
});
