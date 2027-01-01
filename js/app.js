/* ==========================================================================
   Doug & Ben's Excellent Adventure — Lightweight Vanilla JS
   Handles: mobile nav toggle, JSON dispatch loading, filtering, search,
            sorting, and inline article expansion.
   ========================================================================== */

(function () {
  "use strict";

  // ---------- Mobile Navigation Toggle ----------
  const navToggle = document.querySelector("[data-nav-toggle]");
  const siteNav = document.querySelector("[data-site-nav]");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.textContent = isOpen ? "Close" : "Menu";
    });
  }

  // ---------- Dispatch Rendering ----------
  const feedEl = document.querySelector("[data-dispatch-feed]");
  if (!feedEl) return;

  const isPreview = feedEl.hasAttribute("data-preview-limit");
  const previewLimit = parseInt(feedEl.getAttribute("data-preview-limit") || "0", 10);
  const statusEl = document.querySelector("[data-dispatch-status]");
  const searchInput = document.querySelector("[data-dispatch-search]");
  const sortSelect = document.querySelector("[data-dispatch-sort]");
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));

  let allPosts = [];
  let activeCategory = "All";

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return dt.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function badgeClass(category) {
    if (category === "Jonas") return "badge badge-yellow";
    if (category === "Minnesota") return "badge badge-pine";
    if (category === "Wout") return "badge badge-ink";
    return "badge badge-slate";
  }

  function buildCard(post) {
    const tags = Array.isArray(post.tags)
      ? post.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join("")
      : "";

    const bodyParagraphs = Array.isArray(post.body)
      ? post.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")
      : post.body
      ? `<p>${escapeHtml(post.body)}</p>`
      : "";

    const templateBadge = post.starter_template
      ? `<span class="badge badge-template">Starter Template</span>`
      : "";

    const detailsId = `dispatch-detail-${escapeHtml(post.id)}`;
    const hasDetails = Boolean(bodyParagraphs);

    return `
      <article class="dispatch-card" data-cat="${escapeHtml(post.category)}">
        <div class="dispatch-top">
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
            <span class="${badgeClass(post.category)}">${escapeHtml(post.category)}</span>
            ${templateBadge}
          </div>
          <time class="dispatch-date" datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
        </div>
        <h3>${escapeHtml(post.title)}</h3>
        <p class="dispatch-body">${escapeHtml(post.summary)}</p>
        ${
          hasDetails
            ? `<div class="dispatch-details" id="${detailsId}" hidden>
                 ${bodyParagraphs}
                 ${post.author ? `<p class="mono" style="font-size:0.78rem;color:var(--muted);margin-bottom:0;">Filed by ${escapeHtml(post.author)}${post.read_time ? ` · ${escapeHtml(post.read_time)}` : ""}</p>` : ""}
               </div>`
            : ""
        }
        <div class="dispatch-footer">
          <div class="dispatch-tags">${tags}</div>
          ${
            hasDetails
              ? `<button class="read-toggle" type="button" data-toggle-detail="${detailsId}" aria-expanded="false">Read dispatch</button>`
              : ""
          }
        </div>
      </article>
    `;
  }

  function render() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const sortDir = sortSelect ? sortSelect.value : "newest";

    let filtered = allPosts.filter((post) => {
      const catMatch = activeCategory === "All" || post.category === activeCategory;
      if (!catMatch) return false;
      if (!query) return true;
      const haystack = [
        post.title,
        post.summary,
        post.category,
        post.author,
        Array.isArray(post.tags) ? post.tags.join(" ") : "",
        Array.isArray(post.body) ? post.body.join(" ") : "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    filtered.sort((a, b) => {
      const da = a.date || "";
      const db = b.date || "";
      return sortDir === "oldest" ? da.localeCompare(db) : db.localeCompare(da);
    });

    const totalMatches = filtered.length;
    if (isPreview && previewLimit > 0 && !query && activeCategory === "All") {
      filtered = filtered.slice(0, previewLimit);
    }

    if (statusEl) {
      if (totalMatches === 0) {
        statusEl.textContent = "No dispatches match that filter yet.";
      } else if (isPreview && filtered.length < totalMatches) {
        statusEl.textContent = `Showing ${filtered.length} of ${totalMatches} starter dispatches.`;
      } else {
        statusEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "dispatch" : "dispatches"}.`;
      }
    }

    if (filtered.length === 0) {
      feedEl.innerHTML = `
        <div class="callout callout--yellow" style="grid-column:1 / -1;">
          <p><strong>Nothing matched.</strong> Try clearing the search box or switching back to <em>All</em>.</p>
        </div>
      `;
      return;
    }

    feedEl.innerHTML = filtered.map(buildCard).join("");
  }

  feedEl.addEventListener("click", function (event) {
    const btn = event.target.closest("[data-toggle-detail]");
    if (!btn) return;
    const targetId = btn.getAttribute("data-toggle-detail");
    const panel = document.getElementById(targetId);
    if (!panel) return;
    const isHidden = panel.hasAttribute("hidden");
    if (isHidden) {
      panel.removeAttribute("hidden");
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "Hide dispatch";
    } else {
      panel.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "Read dispatch";
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      activeCategory = btn.getAttribute("data-filter") || "All";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      render();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", render);
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", render);
  }

  fetch("data/posts.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then(function (data) {
      allPosts = Array.isArray(data) ? data : Array.isArray(data.posts) ? data.posts : [];
      render();
    })
    .catch(function () {
      if (statusEl) {
        statusEl.textContent = "Could not load data/posts.json.";
      }
      feedEl.innerHTML = `
        <div class="callout" style="grid-column:1 / -1;">
          <p><strong>Local preview tip:</strong> Browsers block <code>fetch()</code> when opening HTML straight from disk (<code>file://</code>). Run <code>python3 -m http.server</code> in this folder or host on GitHub Pages to load <code>data/posts.json</code> automatically.</p>
        </div>
      `;
    });
})();
