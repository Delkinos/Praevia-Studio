function initPraeviaHeader() {
  const headerEl = document.getElementById('cms-header')
  if (!headerEl) return

  headerEl.innerHTML = `
    <div class="container nav-inner">
      <a href="/" class="brand">
        <span class="brand-mark">P</span>
        <span>Praevia Studio</span>
      </a>

      <button
        class="menu-toggle"
        id="menu-toggle"
        aria-label="Toggle navigation menu"
        aria-expanded="false"
      >
        ☰ Menu
      </button>

      <div class="nav-drawer" id="nav-drawer">
        <nav class="nav-links" aria-label="Primary Navigation">
          <a href="/category/ai-tools/">AI Tools</a>
          <a href="/category/web-builders/">Web Builders</a>
          <a href="/category/workflows/">Workflows</a>
          <a href="/category/case-studies/">Case Studies</a>
          <a href="/about/">About</a>
        </nav>
        <div class="nav-actions">
          <a href="/#newsletter" class="btn-primary">Subscribe</a>
          <a href="/contact/" class="nav-contact-link">Contact</a>
        </div>
      </div>
    </div>
  `

  const menuBtn = document.getElementById('menu-toggle')
  const navDrawer = document.getElementById('nav-drawer')
  if (menuBtn && navDrawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navDrawer.classList.toggle('is-open')
      menuBtn.setAttribute('aria-expanded', isOpen)
      menuBtn.textContent = isOpen ? '✕ Close' : '☰ Menu'
    })
  }
}

document.addEventListener('DOMContentLoaded', initPraeviaHeader)
async function initPraeviaCMS() {
  try {
    const res = await fetch('/blogs/posts.json?v=' + Date.now())
    const posts = await res.json()

    // Sort newest first by YYYY-MM-DD
    posts.sort((a, b) => new Date(b.date) - new Date(a.date))

    // 1. Render Homepage Sections if present
    const heroContainer = document.getElementById('cms-hero-feature')
    const stackContainer = document.getElementById('cms-hero-stack')
    const editorsContainer = document.getElementById('cms-editors-pick')
    const reviewsContainer = document.getElementById('cms-latest-reviews')
    const mustReadContainer = document.getElementById('cms-must-read')

    if (heroContainer && posts.length > 0) {
      const heroPost = posts.find((p) => p.featured) || posts[0]
      heroContainer.innerHTML = `
        <img src="${heroPost.image}" alt="${heroPost.title}" class="hero-feature-bg" />
        <div class="hero-feature-content">
          <span class="badge-yellow">${heroPost.category}</span>
          <h1><a href="${heroPost.slug}">${heroPost.title}</a></h1>
          <div class="hero-meta">
            <span>By ${heroPost.author}</span>
            <span>${heroPost.displayDate}</span>
            <span>${heroPost.readTime}</span>
          </div>
          <p class="hero-excerpt">${heroPost.excerpt}</p>
        </div>
      `

      // Top 4 Quick Stack (excluding heroPost)
      const stackPosts = posts
        .filter((p) => p.slug !== heroPost.slug)
        .slice(0, 4)
      if (stackContainer && stackPosts.length > 0) {
        stackContainer.innerHTML = `
          <div class="hero-stack-thumb">
            <img src="${stackPosts[0].image}" alt="${stackPosts[0].title}" />
          </div>
          ${stackPosts
            .map(
              (p) => `
            <div class="hero-stack-item">
              <span class="stack-cat">${p.category}</span>
              <h3><a href="${p.slug}">${p.title}</a></h3>
            </div>
          `,
            )
            .join('')}
        `
      }
    }

    // Editor's Pick (up to 3 posts)
    if (editorsContainer) {
      const picks = posts.filter((p) => p.editorsPick).slice(0, 3)
      const displayPicks = picks.length ? picks : posts.slice(0, 3)
      editorsContainer.innerHTML = displayPicks
        .map(
          (p) => `
        <article class="card-vertical">
          <div class="thumb-wrap">
            <span class="thumb-badge">${p.category}</span>
            <img src="${p.image}" alt="${p.title}" loading="lazy" />
          </div>
          <h3><a href="${p.slug}">${p.title}</a></h3>
        </article>
      `,
        )
        .join('')
    }

    // Latest Reviews & Tutorials (up to 6 newest posts)
    if (reviewsContainer) {
      reviewsContainer.innerHTML = posts
        .slice(0, 6)
        .map(
          (p) => `
        <article class="card-horizontal">
          <div class="thumb-wrap">
            <img src="${p.image}" alt="${p.title}" loading="lazy" />
          </div>
          <div>
            <span class="badge-outline">${p.category}</span>
            <h3><a href="${p.slug}">${p.title}</a></h3>
            <p>${p.excerpt}</p>
            <div class="card-meta">By ${p.author} · ${p.displayDate} · ${p.readTime}</div>
          </div>
        </article>
      `,
        )
        .join('')
    }

    // Must Read (up to 2 posts)
    if (mustReadContainer) {
      const mustReads = posts.filter((p) => p.mustRead).slice(0, 2)
      const displayMust = mustReads.length ? mustReads : posts.slice(0, 2)
      mustReadContainer.innerHTML = displayMust
        .map(
          (p) => `
        <article class="overlay-card">
          <img src="${p.image}" alt="${p.title}" class="overlay-card-bg" loading="lazy" />
          <div class="overlay-card-content">
            <span class="badge-yellow">${p.category}</span>
            <h3><a href="${p.slug}">${p.title}</a></h3>
            <p>${p.excerpt}</p>
          </div>
        </article>
      `,
        )
        .join('')
    }

    // 2. Render Topic / Category Archive Page if [data-category] is present
    const categoryGrid = document.getElementById('cms-category-grid')
    if (categoryGrid) {
      const targetCat = categoryGrid.getAttribute('data-category')
      const filtered = posts.filter((p) => p.categorySlug === targetCat)

      if (filtered.length === 0) {
        categoryGrid.innerHTML = `<p style="color: var(--ink-soft);">New guides in this topic are being tested and will be published soon.</p>`
      } else {
        categoryGrid.innerHTML = filtered
          .map(
            (p) => `
          <article class="card-horizontal">
            <div class="thumb-wrap">
              <img src="${p.image}" alt="${p.title}" loading="lazy" />
            </div>
            <div>
              <span class="badge-outline">${p.category}</span>
              <h3><a href="${p.slug}">${p.title}</a></h3>
              <p>${p.excerpt}</p>
              <div class="card-meta">By ${p.author} · ${p.displayDate} · ${p.readTime}</div>
            </div>
          </article>
        `,
          )
          .join('')
      }
    }
  } catch (err) {
    console.error('Praevia CMS load error:', err)
  }
}

document.addEventListener('DOMContentLoaded', initPraeviaCMS)
