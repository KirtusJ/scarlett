(() => {
  "use strict";
  const panel = document.getElementById("find-page");
  const data = document.getElementById("printed-page-data");
  if (!panel || !data) return;
  const {copies, coverage, directory} = JSON.parse(data.textContent);
  const form = panel.querySelector("form");
  const code = form.elements.namedItem("copyCode");
  const page = form.elements.namedItem("pageNumber");
  const status = panel.querySelector('[role="status"]');
  const links = panel.querySelector(".page-actions");

  function addLink(label, href) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = label;
    links.appendChild(anchor);
  }
  function clearResult() {
    links.replaceChildren();
    status.textContent = "";
    for (const field of [code, page]) field.removeAttribute("aria-invalid");
  }
  function invalid(field, message) {
    field.setAttribute("aria-invalid", "true");
    status.textContent = message;
    field.focus();
  }
  form.addEventListener("input", clearResult);
  form.addEventListener("submit", event => {
    event.preventDefault();
    clearResult();
    const id = code.value.trim();
    if (!/^[0-9]{6}$/.test(id)) {
      invalid(code, "Enter all six digits following /p/ in the footer.");
      return;
    }
    const copy = copies[id];
    if (!copy) {
      if (coverage === "all") {
        invalid(code, "The printed-copy directory has no entry for " + id + ". Check the six digits against the sheet.");
      } else {
        invalid(code, "Copy " + id + " is outside this index. Look up the code in the full online directory.");
        const lookup = new URL(directory);
        lookup.searchParams.set("copy", id);
        if (/^[0-9]{1,4}$/.test(page.value.trim())) lookup.searchParams.set("page", page.value.trim());
        addLink("Look up copy " + id + " in the full online directory", lookup.href);
      }
      return;
    }
    const number = page.value.trim();
    if (!/^[0-9]+$/.test(number) || Number(number) < 1 || Number(number) > copy.headings.length) {
      invalid(page, "Copy " + id + " has " + copy.headings.length + " pages. Enter a whole page number from 1 to " + copy.headings.length + ".");
      return;
    }
    const index = Number(number);
    const identity = copy.title + " · " + copy.treatment;
    const state = coverage === "offline" ? "Included in this collection" : copy.current ? "Current reading copy" : "Archived reading copy";
    status.textContent = identity + ". " + state + " " + id + ". Page " + index + " of " + copy.headings.length + ". " + copy.headings[index - 1] + ".";
    addLink("Open page " + index + " in this PDF", copy.pdf + "#page=" + index);
    if (copy.reader) addLink("Read page " + index + " in HTML", copy.reader + "#printed-page-" + index);
    addLink(coverage === "offline" ? "Check the publication record and notices online" : "Check the publication record and notices", copy.record);
  });
  panel.hidden = false;
  if (coverage === "all") {
    const query = new URLSearchParams(window.location.search);
    const suppliedCode = query.get("copy") || "";
    const suppliedPage = query.get("page") || "";
    if (/^[0-9]{6}$/.test(suppliedCode)) {
      code.value = suppliedCode;
      if (/^[0-9]{1,4}$/.test(suppliedPage)) {
        page.value = suppliedPage;
        form.requestSubmit();
      }
    }
  }
})();
