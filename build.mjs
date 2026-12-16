import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.join(__dirname, 'content');
const INDEX_PATH = path.join(__dirname, 'index.html');
const LINDSAY_PATH = path.join(__dirname, 'lindsay-electrician.html');
const STYLE_PATH = path.join(__dirname, 'style.css');
const SITE_ORIGIN = 'https://johnstonelectricalcontracting.com';

const ANNOUNCEMENT_ICONS = {
  none: '',
  bullhorn: 'fas fa-bullhorn',
  bolt: 'fas fa-bolt',
  calendar: 'fas fa-calendar-alt',
  trophy: 'fas fa-trophy',
  snowflake: 'fas fa-snowflake',
  sun: 'fas fa-sun',
  star: 'fas fa-star',
  tools: 'fas fa-tools',
  home: 'fas fa-home',
  check: 'fas fa-check-circle',
  info: 'fas fa-info-circle',
};

const COMMUNITY_ICONS = {
  'trash-alt': 'fas fa-trash-alt',
  'hands-helping': 'fas fa-hands-helping',
  heart: 'fas fa-heart',
  leaf: 'fas fa-leaf',
  users: 'fas fa-users',
  star: 'fas fa-star',
  'calendar-alt': 'fas fa-calendar-alt',
  bullhorn: 'fas fa-bullhorn',
  bolt: 'fas fa-bolt',
  tools: 'fas fa-tools',
  home: 'fas fa-home',
  trophy: 'fas fa-trophy',
  handshake: 'fas fa-handshake',
  'info-circle': 'fas fa-info-circle',
};

const SERVICE_ICONS = {
  'fa-plug': 'fas fa-plug',
  'fa-clipboard-check': 'fas fa-clipboard-check',
  'fa-hammer': 'fas fa-hammer',
  'fa-bolt': 'fas fa-bolt',
  'fa-tools': 'fas fa-tools',
  'fa-hard-hat': 'fas fa-hard-hat',
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderInlineBold(value) {
  return escapeHtml(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

export function sanitizeUrl(rawUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('./') ||
    /^https?:\/\//i.test(trimmed) ||
    /^tel:/i.test(trimmed) ||
    /^mailto:/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export function normalizeAssetPath(assetPath) {
  const trimmed = String(assetPath ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/pai/')) {
    return `.${trimmed}`;
  }
  return trimmed;
}

export function toAbsoluteSiteUrl(assetPath) {
  const trimmed = String(assetPath ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const cleaned = trimmed.replace(/^\.\//, '/');
  return `${SITE_ORIGIN}${cleaned.startsWith('/') ? cleaned : `/${cleaned}`}`;
}

export function renderOgImage(teamData) {
  const imgUrl = toAbsoluteSiteUrl(teamData?.photo || '/pai/team2.webp');
  return `    <meta property="og:image" content="${escapeHtml(imgUrl)}">`;
}

export function renderTwitterImage(teamData) {
  const imgUrl = toAbsoluteSiteUrl(teamData?.photo || '/pai/team2.webp');
  return `    <meta name="twitter:image" content="${escapeHtml(imgUrl)}">`;
}

export function renderTeamIntro(teamData) {
  return `                <p>${renderInlineBold(teamData?.intro)}</p>`;
}

export function renderTeamHighlights(teamData) {
  const highlights = Array.isArray(teamData?.highlights) ? teamData.highlights : [];
  const itemsHtml = highlights
    .map(
      (item) =>
        `                    <li><i class="fas fa-check-circle"></i> <strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.description)}</li>`
    )
    .join('\n');
  return [
    `                <ul class="trust-list">`,
    itemsHtml,
    `                </ul>`,
  ].join('\n');
}

export function renderTeamPhoto(teamData, useLindsayAlt = false) {
  const src = normalizeAssetPath(teamData?.photo || '/pai/team2.webp');
  const alt = useLindsayAlt
    ? teamData?.lindsay_photo_alt || teamData?.photo_alt
    : teamData?.photo_alt;
  return [
    `            <div class="trust-img">`,
    `                <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" width="600" height="400">`,
    `            </div>`,
  ].join('\n');
}

function readJson(filename) {
  const filePath = path.join(CONTENT_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required content file: ${filePath}`);
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid JSON in ${filename}: ${err.message}`);
  }
}

function renderBannerCta(label, action, customUrl, className) {
  const cleanLabel = String(label ?? '').trim();
  const cleanAction = String(action ?? 'none');
  if (!cleanLabel || cleanAction === 'none') {
    return '';
  }

  if (cleanAction === 'quote_modal') {
    return `<a href="#contact" onclick="openModal(); return false;" class="${className}">${escapeHtml(cleanLabel)}</a>`;
  }
  if (cleanAction === 'call') {
    return `<a href="tel:7053447770" class="${className}">${escapeHtml(cleanLabel)}</a>`;
  }
  if (cleanAction === 'awards' || cleanAction === 'services' || cleanAction === 'projects') {
    return `<a href="#${cleanAction}" class="${className}">${escapeHtml(cleanLabel)}</a>`;
  }
  if (cleanAction === 'custom_url') {
    const safeUrl = sanitizeUrl(customUrl);
    if (safeUrl) {
      const isExternal = /^https?:\/\//i.test(safeUrl);
      const targetAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeHtml(safeUrl)}"${targetAttrs} class="${className}">${escapeHtml(cleanLabel)}</a>`;
    }
  }
  return '';
}

export function renderAnnouncement(data) {
  const bar = data?.top_bar ?? data;
  const message = String(bar?.message ?? '').trim();
  if (!bar?.enabled || !message) {
    return '';
  }

  const style = bar.style === 'dark' ? 'dark' : 'yellow';
  const iconClass = ANNOUNCEMENT_ICONS[bar.icon] ?? '';
  const iconHtml = iconClass
    ? `<i class="${iconClass} announcement-bar__icon" aria-hidden="true"></i>`
    : '';
  const ctaHtml = renderBannerCta(
    bar.link_label,
    bar.link_action,
    bar.custom_url,
    'announcement-bar__cta'
  );

  return [
    `    <div class="announcement-bar announcement-bar--${style}" role="region" aria-label="Announcement">`,
    `        <div class="container announcement-bar__inner">`,
    `            <span class="announcement-bar__content">${iconHtml}<span>${renderInlineBold(message)}</span></span>`,
    ctaHtml ? `            ${ctaHtml}` : null,
    `        </div>`,
    `    </div>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function renderFeatureBanner(announcementData, awardsData) {
  const banner = announcementData?.feature_banner;
  const headline = String(banner?.headline ?? '').trim();
  if (!banner?.enabled || !headline) {
    return '';
  }

  const iconClass = ANNOUNCEMENT_ICONS[banner.icon] ?? '';
  const iconHtml = iconClass
    ? [
        `                <div class="feature-banner__icon" aria-hidden="true">`,
        `                    <i class="${iconClass}"></i>`,
        `                </div>`,
      ].join('\n')
    : '';

  const subtext = String(banner.subtext ?? '').trim();
  let highlightText = '';
  if (banner.append_award_totals) {
    const years = Array.isArray(awardsData?.years) ? awardsData.years : [];
    const totalAwards = years.reduce(
      (sum, year) => sum + (Array.isArray(year.items) ? year.items.length : 0),
      0
    );
    const yearsCount = years.length;
    if (totalAwards > 0 && yearsCount > 0) {
      highlightText = `${totalAwards} Award${totalAwards === 1 ? '' : 's'} Over ${yearsCount} Consecutive Year${yearsCount === 1 ? '' : 's'}`;
    }
  } else {
    highlightText = String(banner.highlight_text ?? '').trim();
  }

  const sublineParts = [];
  if (subtext) sublineParts.push(escapeHtml(subtext));
  if (highlightText) {
    sublineParts.push(`<strong class="feature-banner__highlight">${escapeHtml(highlightText)}</strong>`);
  }
  const sublineHtml =
    sublineParts.length > 0
      ? [
          `                    <div class="feature-banner__subtext">`,
          `                        ${sublineParts.join(' • ')}`,
          `                    </div>`,
        ].join('\n')
      : '';

  const ctaHtml = renderBannerCta(
    banner.button_label,
    banner.button_action,
    banner.custom_url,
    'btn btn-primary feature-banner__cta'
  );

  return [
    `    <aside class="awards-callout-banner feature-banner" role="region" aria-label="Featured announcement">`,
    `        <div class="container feature-banner__inner">`,
    `            <div class="feature-banner__body">`,
    iconHtml || null,
    `                <div>`,
    `                    <div class="feature-banner__headline">`,
    `                        ${escapeHtml(headline)}`,
    `                    </div>`,
    sublineHtml || null,
    `                </div>`,
    `            </div>`,
    ctaHtml ? `            ${ctaHtml}` : null,
    `        </div>`,
    `    </aside>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function renderServices(data) {
  const categories = Array.isArray(data?.categories) ? data.categories : [];
  const cardsHtml = categories
    .map((cat) => {
      const idAttr = cat.id ? ` id="${escapeHtml(cat.id)}"` : '';
      const iconClass = SERVICE_ICONS[cat.icon] ?? 'fas fa-tools';
      const items = Array.isArray(cat.items) ? cat.items : [];
      const itemsHtml = items
        .map(
          (item) =>
            `                        <li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.description)}</li>`
        )
        .join('\n');
      const footerHtml = cat.footer_note
        ? `\n                        <li>${escapeHtml(cat.footer_note)}</li>`
        : '';

      return [
        `                <div class="service-card"${idAttr}>`,
        `                    <div class="service-icon"><i class="${iconClass}"></i></div>`,
        `                    <h3>${escapeHtml(cat.title)}</h3>`,
        `                    <ul>`,
        itemsHtml + footerHtml,
        `                    </ul>`,
        `                </div>`,
      ].join('\n');
    })
    .join('\n');

  return [
    `        <div class="container">`,
    `            <div class="text-center section-intro">`,
    `                <h2>Our Expertise</h2>`,
    `                <p>${escapeHtml(data?.subtitle)}</p>`,
    `            </div>`,
    `            <div class="services-grid">`,
    cardsHtml,
    `            </div>`,
    `        </div>`,
  ].join('\n');
}

export function renderProjects(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const slidesHtml = items
    .map((item, idx) => {
      const imgSrc = normalizeAssetPath(item.image);
      const lazyAttr = idx >= 3 ? ' loading="lazy"' : '';
      return [
        `                    <div class="carousel-slide">`,
        `                        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.alt)}"${lazyAttr} width="800" height="600" onclick="openLightbox(this.src)">`,
        `                        <div class="carousel-caption">`,
        `                            <h3>${escapeHtml(item.title)}</h3>`,
        `                            <p>${escapeHtml(item.description)}</p>`,
        `                        </div>`,
        `                    </div>`,
      ].join('\n');
    })
    .join('\n\n');

  return [
    `        <div class="container text-center">`,
    `            <h2>Our Recent Projects</h2>`,
    `            <p>${escapeHtml(data?.subtitle)}</p>`,
    ``,
    `            <div class="carousel-wrapper" role="region" aria-label="Project gallery carousel">`,
    `                <button class="carousel-btn prev-btn" aria-label="Previous slide">❮</button>`,
    `                <div class="carousel-track">`,
    slidesHtml,
    `                </div>`,
    `                <button class="carousel-btn next-btn" aria-label="Next slide">❯</button>`,
    `            </div>`,
    `        </div>`,
  ].join('\n');
}

function renderAwardCards(years) {
  return years
    .map((yearObj) => {
      const items = Array.isArray(yearObj.items) ? yearObj.items : [];
      const count = items.length;
      const highlightBadge = String(yearObj.highlight_badge ?? '').trim();
      const isExpanded = Boolean(yearObj.expanded_by_default);
      const cardClasses = isExpanded ? 'badge-card' : 'badge-card closed-year';
      const cardStyle = highlightBadge
        ? ' style="border: 2px solid var(--primary-color); box-shadow: 0 4px 15px rgba(251, 192, 45, 0.25);"'
        : '';
      const pillHtml = highlightBadge
        ? `\n                                <span style="background: #ef4444; color: #fff; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 12px; margin-left: 5px; text-transform: uppercase; letter-spacing: 0.5px;">${escapeHtml(highlightBadge)}</span>`
        : '';

      const itemsHtml = items
        .map(
          (award) =>
            `                            <div class="award-list-item"><i class="fas fa-trophy"></i><div class="award-details"><span class="award-cat">${escapeHtml(award.category)}</span><span class="award-rank">${escapeHtml(String(award.rank ?? '').toUpperCase())}</span></div></div>`
        )
        .join('\n');

      return [
        `                    <div class="${cardClasses}"${cardStyle}>`,
        `                        <div class="badge-header" onclick="toggleAward(this)">`,
        `                            <div class="header-content">`,
        `                                <span>${escapeHtml(yearObj.year)}</span>`,
        `                                <i class="fas fa-trophy header-trophy"></i>`,
        `                                <span class="award-count">${count} Award${count === 1 ? '' : 's'}</span>${pillHtml}`,
        `                            </div>`,
        `                            <i class="fas fa-chevron-down toggle-icon"></i>`,
        `                        </div>`,
        `                        <div class="badge-container">`,
        itemsHtml,
        `                        </div>`,
        `                    </div>`,
      ].join('\n');
    })
    .join('\n\n');
}

export function renderAwards(data) {
  const years = Array.isArray(data?.years) ? data.years : [];
  const totalAwards = years.reduce(
    (sum, year) => sum + (Array.isArray(year.items) ? year.items.length : 0),
    0
  );
  const yearsCount = years.length;
  const quoteText = String(data?.quote ?? '').replace(/^["“]+|["”]+$/g, '');
  const badgesHtml = renderAwardCards(years);

  return [
    `        <div class="container">`,
    `            <div class="awards-split-layout">`,
    `                <div class="awards-intro-side">`,
    `                    <p class="community-subtitle">Award Winning Service</p>`,
    `                    <h2>Voted Kawartha’s Best</h2>`,
    `                    <p>${totalAwards} Award${totalAwards === 1 ? '' : 's'}. ${yearsCount} Year${yearsCount === 1 ? '' : 's'} Running.<br>Thank you for making us your #1 choice.</p>`,
    `                    <div style="background: #fff; border-left: 4px solid var(--primary-color); padding: 15px; border-radius: 0 8px 8px 0; margin-top: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.04);">`,
    `                        <p style="margin: 0; font-size: 0.95rem; font-weight: 600; color: #333; line-height: 1.5;">`,
    `                            "${escapeHtml(quoteText)}"`,
    `                        </p>`,
    `                        <span style="display: block; margin-top: 8px; font-size: 0.85rem; color: #777; font-weight: 700;">${escapeHtml(data?.quote_attribution)}</span>`,
    `                    </div>`,
    `                    <i class="fas fa-trophy intro-big-icon"></i>`,
    `                </div>`,
    `                <div class="awards-grid-badges">`,
    badgesHtml,
    `                </div>`,
    `            </div>`,
    `        </div>`,
  ].join('\n');
}

export function renderLindsayAwards(data) {
  const years = Array.isArray(data?.years) ? data.years : [];
  const totalAwards = years.reduce(
    (sum, year) => sum + (Array.isArray(year.items) ? year.items.length : 0),
    0
  );
  const yearsCount = years.length;
  const badgesHtml = renderAwardCards(years);

  return [
    `        <div class="container">`,
    `            <div class="awards-split-layout">`,
    `                <div class="awards-intro-side">`,
    `                    <p class="community-subtitle">Award Winning Service</p>`,
    `                    <h2>Lindsay's Choice for Electrical</h2>`,
    `                    <p>${totalAwards} Award${totalAwards === 1 ? '' : 's'}. ${yearsCount} Year${yearsCount === 1 ? '' : 's'} Running.<br>Thank you for making us your #1 choice.</p>`,
    `                    <i class="fas fa-trophy intro-big-icon"></i>`,
    `                </div>`,
    `                <div class="awards-grid-badges">`,
    badgesHtml,
    `                </div>`,
    `            </div>`,
    `        </div>`,
  ].join('\n');
}

export function renderCommunityHighlightBox(data) {
  const iconClass = COMMUNITY_ICONS[data?.highlight_icon] ?? 'fas fa-hands-helping';
  const linkLabel = String(data?.link_label ?? '').trim();
  const safeUrl = sanitizeUrl(data?.link_url);
  const isExternal = /^https?:\/\//i.test(safeUrl);
  const linkHtml =
    linkLabel && safeUrl
      ? `\n                        <a href="${escapeHtml(safeUrl)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''} class="highlight-link">${escapeHtml(linkLabel)}</a>`
      : '';

  return [
    `                    <div class="community-highlight highlight-box">`,
    `                        <h3 class="highlight-title">`,
    `                            <i class="${iconClass} highlight-icon"></i> ${escapeHtml(data?.highlight_title)}`,
    `                        </h3>`,
    `                        <p class="highlight-text">${renderInlineBold(data?.highlight_text)}</p>${linkHtml}`,
    `                    </div>`,
  ].join('\n');
}

export function renderCommunity(data) {
  const subtitle = String(data?.subtitle ?? '').trim();
  const heading = String(data?.heading ?? 'Community Impact').trim();
  const cardPhoto = String(data?.card_photo ?? '').trim();
  const usePhoto = data?.card_type === 'photo' && Boolean(cardPhoto);

  let rightCardHtml;
  if (usePhoto) {
    const imgSrc = normalizeAssetPath(cardPhoto);
    const caption = String(data?.card_caption ?? '').trim();
    const altText =
      String(data?.card_photo_alt ?? '').trim() ||
      caption ||
      heading ||
      'Johnston Electrical & Contracting';
    const captionHtml = caption
      ? `\n                        <div class="community-card__caption">${escapeHtml(caption)}</div>`
      : '';

    rightCardHtml = [
      `                    <div class="community-card community-card--photo">`,
      `                        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(altText)}" class="community-card__img" loading="lazy" width="600" height="400">${captionHtml}`,
      `                    </div>`,
    ].join('\n');
  } else {
    const cardIconClass = COMMUNITY_ICONS[data?.card_icon] ?? 'fas fa-hands-helping';
    const cardLine1 = String(data?.card_line_1 ?? '').trim() || 'Locally Owned.';
    const cardLine2 = String(data?.card_line_2 ?? '').trim();
    const cardHeadingHtml = [escapeHtml(cardLine1), cardLine2 ? escapeHtml(cardLine2) : null]
      .filter(Boolean)
      .join('<br>');

    rightCardHtml = [
      `                    <div class="community-card">`,
      `                        <i class="${cardIconClass} community-icon"></i>`,
      `                        <h3 class="text-white">${cardHeadingHtml}</h3>`,
      `                    </div>`,
    ].join('\n');
  }

  const rowClass =
    data?.layout === 'image_left' ? 'community-row community-row--reverse' : 'community-row';

  return [
    `            <div class="${rowClass}">`,
    `                <div class="col-flex community-text">`,
    subtitle ? `                    <p class="community-subtitle">${escapeHtml(subtitle)}</p>` : null,
    `                    <h2>${escapeHtml(heading)}</h2>`,
    `                    <p>${renderInlineBold(data?.intro)}</p>`,
    ``,
    renderCommunityHighlightBox(data),
    `                </div>`,
    ``,
    `                <div class="col-flex text-center">`,
    rightCardHtml,
    `                </div>`,
    `            </div>`,
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function renderReviews(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const cardsHtml = items
    .map((item) => {
      const cleanQuote = String(item.quote ?? '').trim().replace(/^["“]+|["”]+$/g, '');
      const cleanAuthor = String(item.author ?? '').trim().replace(/^[-–—]\s*/, '');
      return [
        `                <div class="service-card">`,
        `                    <div class="quote-icon"><i class="fas fa-quote-left"></i></div>`,
        `                    <p>"${escapeHtml(cleanQuote)}"</p>`,
        `                    <h5 class="review-author">- ${escapeHtml(cleanAuthor)}</h5>`,
        `                </div>`,
      ].join('\n');
    })
    .join('\n');

  return [
    `            <div class="services-grid reviews-wrapper">`,
    cardsHtml,
    `            </div>`,
  ].join('\n');
}

export function renderFaq(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const leftCount = Math.ceil((items.length + 1) / 2);
  const leftItems = items.slice(0, leftCount);
  const rightItems = items.slice(leftCount);

  const renderFaqItem = (item) =>
    [
      `                    <div class="faq-item">`,
      `                        <details>`,
      `                            <summary>${escapeHtml(item.question)}</summary>`,
      `                            <div class="faq-answer">`,
      `                                ${renderInlineBold(item.answer)}`,
      `                            </div>`,
      `                        </details>`,
      `                    </div>`,
    ].join('\n');

  const ctaCard = [
    `                    <div class="faq-item faq-cta">`,
    `                        <div class="faq-cta-content">`,
    `                            <h3 class="faq-cta-title">Still have questions?</h3>`,
    `                            <p class="faq-cta-text">We are here to help with your project.</p>`,
    `                            <button onclick="openModal()" class="btn btn-primary btn-full">Ask Us Directly</button>`,
    `                        </div>`,
    `                    </div>`,
  ].join('\n');

  return [
    `        <div class="container">`,
    `            <div class="text-center section-intro">`,
    `                <h2>Frequently Asked Questions</h2>`,
    `                <p>${escapeHtml(data?.subtitle)}</p>`,
    `            </div>`,
    ``,
    `            <div class="faq-wrapper">`,
    `                <div class="faq-column">`,
    leftItems.map(renderFaqItem).join('\n\n'),
    `                </div>`,
    ``,
    `                <div class="faq-column">`,
    [...rightItems.map(renderFaqItem), ctaCard].join('\n\n'),
    `                </div>`,
    `            </div>`,
    `        </div>`,
  ].join('\n');
}

export function replaceMarkerBlock(html, key, renderedContent, eol = '\n') {
  const startMarker = `<!-- CMS:START:${key} -->`;
  const endMarker = `<!-- CMS:END:${key} -->`;
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing or malformed CMS markers for "${key}" in index.html`);
  }

  const normalizedContent = renderedContent.replace(/\r?\n/g, eol);
  const inner = normalizedContent ? `${eol}${normalizedContent}${eol}` : '';
  const before = html.slice(0, startIdx + startMarker.length);
  const after = html.slice(endIdx);
  const lineStart = html.lastIndexOf('\n', endIdx) + 1;
  const endIndent = html.slice(lineStart, endIdx);
  const safeIndent = /^[ \t]*$/.test(endIndent) ? endIndent : '';

  return `${before}${inner}${inner ? safeIndent : ''}${after}`;
}

export function getStyleVersionHash() {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(STYLE_PATH))
    .digest('hex')
    .slice(0, 8);
}

export function applyStyleCacheBust(html, styleHash) {
  if (!styleHash) return html;
  return html.replace(
    /href="\.\/style\.css(?:\?v=[a-f0-9]+)?"/g,
    `href="./style.css?v=${styleHash}"`
  );
}

export function buildHtml(html, content) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  let result = html;
  result = replaceMarkerBlock(result, 'og-image', renderOgImage(content.team), eol);
  result = replaceMarkerBlock(result, 'twitter-image', renderTwitterImage(content.team), eol);
  result = replaceMarkerBlock(result, 'announcement', renderAnnouncement(content.announcement), eol);
  result = replaceMarkerBlock(
    result,
    'feature-banner',
    renderFeatureBanner(content.announcement, content.awards),
    eol
  );
  result = replaceMarkerBlock(result, 'services', renderServices(content.services), eol);
  result = replaceMarkerBlock(result, 'projects', renderProjects(content.projects), eol);
  result = replaceMarkerBlock(result, 'team-intro', renderTeamIntro(content.team), eol);
  result = replaceMarkerBlock(result, 'team-highlights', renderTeamHighlights(content.team), eol);
  result = replaceMarkerBlock(result, 'team-photo', renderTeamPhoto(content.team, false), eol);
  result = replaceMarkerBlock(result, 'awards', renderAwards(content.awards), eol);
  result = replaceMarkerBlock(result, 'community', renderCommunity(content.community), eol);
  result = replaceMarkerBlock(result, 'reviews', renderReviews(content.reviews), eol);
  result = replaceMarkerBlock(result, 'faq', renderFaq(content.faq), eol);
  return applyStyleCacheBust(result, content.styleHash);
}

export function buildLindsayHtml(html, content) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  let result = html;
  result = replaceMarkerBlock(result, 'og-image', renderOgImage(content.team), eol);
  result = replaceMarkerBlock(result, 'twitter-image', renderTwitterImage(content.team), eol);
  result = replaceMarkerBlock(result, 'announcement', renderAnnouncement(content.announcement), eol);
  result = replaceMarkerBlock(result, 'lindsay-team-photo', renderTeamPhoto(content.team, true), eol);
  result = replaceMarkerBlock(result, 'lindsay-awards', renderLindsayAwards(content.awards), eol);
  result = replaceMarkerBlock(result, 'community', renderCommunity(content.community), eol);
  return applyStyleCacheBust(result, content.styleHash);
}

export function main() {
  const content = {
    announcement: readJson('announcement.json'),
    team: readJson('team.json'),
    services: readJson('services.json'),
    projects: readJson('projects.json'),
    awards: readJson('awards.json'),
    community: readJson('community.json'),
    reviews: readJson('reviews.json'),
    faq: readJson('faq.json'),
    styleHash: getStyleVersionHash(),
  };

  const targets = [
    { path: INDEX_PATH, label: 'index.html', build: buildHtml },
    { path: LINDSAY_PATH, label: 'lindsay-electrician.html', build: buildLindsayHtml },
  ];

  for (const target of targets) {
    const current = fs.readFileSync(target.path, 'utf8');
    const next = target.build(current, content);
    if (next !== current) {
      fs.writeFileSync(target.path, next, 'utf8');
      console.log(`Updated ${target.label} from content/*.json`);
    } else {
      console.log(`${target.label} is already up to date`);
    }
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  try {
    main();
  } catch (err) {
    console.error(`Build failed: ${err.message}`);
    process.exit(1);
  }
}
