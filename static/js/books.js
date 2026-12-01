(() => {
  const filters = document.querySelector(".library-filters");
  const query = document.getElementById("book-query");
  const buttons = [...filters.querySelectorAll("[data-topic]")];
  const entries = [...document.querySelectorAll("[data-book]")].map((element) => ({
    element,
    topic: element.dataset.topic,
    text: element.textContent.normalize("NFKC").toLowerCase(),
  }));
  const count = document.getElementById("book-count");
  const empty = document.getElementById("book-empty");
  let topic = "";

  function filterBooks() {
    const terms = query.value.normalize("NFKC").trim().toLowerCase().split(/\s+/);
    let visible = 0;
    for (const entry of entries) {
      const matches = (!topic || entry.topic === topic) &&
        terms.every((term) => entry.text.includes(term));
      entry.element.hidden = !matches;
      if (matches) visible += 1;
    }
    count.textContent = visible;
    empty.hidden = visible !== 0;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.topic === topic));
    }
  }

  function revealLinkedBook() {
    if (!/^#book-\d+$/.test(location.hash)) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.hidden) return;
    query.value = "";
    topic = "";
    filterBooks();
    target.scrollIntoView();
  }

  query.addEventListener("input", filterBooks);
  for (const button of buttons) {
    button.addEventListener("click", () => {
      topic = button.dataset.topic;
      filterBooks();
    });
  }
  window.addEventListener("hashchange", revealLinkedBook);
  filters.hidden = false;
  filterBooks();
  revealLinkedBook();
})();
