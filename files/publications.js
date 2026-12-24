// Publication content is maintained in publications.json; no build step is needed.
(() => {
  const container = document.getElementById('publications');
  const dataURL = new URL('publications.json', document.currentScript.src);
  const groups = [
    { id: 'major', en: 'Major Works', zh: '主要工作' },
    { id: 'co-author', en: 'Co-author Works', zh: '其他工作' }
  ];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function translations(value) {
    if (typeof value === 'string') return { en: value, zh: value };
    return { en: value?.en || value?.zh || '', zh: value?.zh || value?.en || '' };
  }

  function appendLocalized(parent, value, tag = 'span') {
    const text = translations(value);
    const chinese = document.documentElement.lang.startsWith('zh');
    for (const language of ['en', 'zh']) {
      const show = (language === 'zh') === chinese;
      const node = element(tag, language + (show ? ' show' : ''), text[language]);
      node.lang = language === 'zh' ? 'zh-CN' : 'en';
      parent.appendChild(node);
    }
  }

  function requireText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(field + ' must be non-empty text');
  }

  function validateLocalized(value, field) {
    if (typeof value === 'string') return requireText(value, field);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(field + ' must be text or {en, zh}');
    for (const language of ['en', 'zh']) {
      if (value[language] !== undefined && typeof value[language] !== 'string') throw new Error(field + '.' + language + ' must be text');
    }
    if (!translations(value).en.trim()) throw new Error(field + ' needs at least one translation');
  }

  function validateURL(value, field) {
    requireText(value, field);
    if (!['http:', 'https:'].includes(new URL(value, document.baseURI).protocol)) throw new Error(field + ' must be an HTTP(S) URL or relative path');
  }

  function positiveNumber(value, field) {
    if (!Number.isInteger(value) || value <= 0) throw new Error(field + ' must be a positive integer');
  }

  function validate(data) {
    if (!data || !Array.isArray(data.papers)) throw new Error('publications.json needs a papers array');
    const ids = new Set();
    data.papers.forEach((paper, index) => {
      const field = 'papers[' + index + ']';
      if (!paper || typeof paper !== 'object') throw new Error(field + ' must be an object');
      requireText(paper.id, field + '.id');
      if (!/^[a-z0-9][a-z0-9_-]*$/.test(paper.id) || ids.has(paper.id)) throw new Error(field + '.id must be unique lowercase letters, numbers, hyphens or underscores');
      ids.add(paper.id);
      if (!groups.some(group => group.id === paper.group)) throw new Error(field + '.group must be major or co-author');
      validateLocalized(paper.title, field + '.title');
      if (paper.publication) validateLocalized(paper.publication, field + '.publication');
      if (paper.summary) validateLocalized(paper.summary, field + '.summary');
      if (paper.authors !== undefined && !Array.isArray(paper.authors)) throw new Error(field + '.authors must be an array');
      (paper.authors || []).forEach((author, authorIndex) => {
        const key = field + '.authors[' + authorIndex + ']';
        requireText(typeof author === 'string' ? author : author?.name, key);
        if (typeof author === 'object') {
          for (const flag of ['highlight', 'equalContribution']) {
            if (author[flag] !== undefined && typeof author[flag] !== 'boolean') throw new Error(key + '.' + flag + ' must be true or false');
          }
        }
      });
      if (paper.links !== undefined && !Array.isArray(paper.links)) throw new Error(field + '.links must be an array');
      (paper.links || []).forEach((link, linkIndex) => {
        validateLocalized(link?.label, field + '.links[' + linkIndex + '].label');
        validateURL(link.url, field + '.links[' + linkIndex + '].url');
      });
      validateURL(paper.image?.src, field + '.image.src');
      if (paper.image.alt !== undefined && typeof paper.image.alt !== 'string') throw new Error(field + '.image.alt must be text');
      for (const dimension of ['width', 'height']) {
        if (paper.image[dimension] !== undefined) positiveNumber(paper.image[dimension], field + '.image.' + dimension);
      }
      if (paper.image.sizes !== undefined) requireText(paper.image.sizes, field + '.image.sizes');
      if (paper.image.srcset !== undefined) {
        if (!Array.isArray(paper.image.srcset)) throw new Error(field + '.image.srcset must be an array');
        paper.image.srcset.forEach((source, sourceIndex) => {
          validateURL(source?.src, field + '.image.srcset[' + sourceIndex + '].src');
          positiveNumber(source.width, field + '.image.srcset[' + sourceIndex + '].width');
        });
      }
    });
    return data.papers;
  }

  function renderPaper(paper) {
    const row = element('tr');
    row.id = 'paper-' + paper.id;
    row.dataset.paperId = paper.id;
    const imageCell = element('td', 'pub_td1');
    const image = element('img', 'papericon');
    image.src = paper.image.src;
    image.alt = paper.image.alt || 'Paper overview';
    image.loading = 'lazy';
    image.decoding = 'async';
    for (const dimension of ['width', 'height']) {
      if (paper.image[dimension]) image.setAttribute(dimension, paper.image[dimension]);
    }
    if (paper.image.srcset?.length) {
      image.srcset = paper.image.srcset.map(source => source.src + ' ' + source.width + 'w').join(', ');
      image.sizes = paper.image.sizes || '190px';
    }
    imageCell.appendChild(image);
    const details = element('td', 'pub_td2');
    const title = element('b', 'paper-title');
    title.id = 'paper-title-' + paper.id;
    if (typeof paper.title === 'string') title.textContent = paper.title;
    else appendLocalized(title, paper.title);
    details.appendChild(title);
    const front = element('div', 'paper-face paper-front');
    front.id = 'paper-details-' + paper.id;
    if (paper.authors?.length) {
      const authors = element('div', 'paper-authors');
      paper.authors.forEach((author, index) => {
        if (index) authors.appendChild(document.createTextNode(', '));
        const data = typeof author === 'string' ? { name: author } : author;
        const name = data.name + (data.equalContribution ? '*' : '');
        authors.appendChild(data.highlight ? element('u', '', name) : document.createTextNode(name));
      });
      front.appendChild(authors);
    }
    if (paper.publication) {
      const publication = element('div', 'paper-venue');
      if (typeof paper.publication === 'string') publication.textContent = paper.publication;
      else appendLocalized(publication, paper.publication);
      front.appendChild(publication);
    }
    const links = element('div', 'paper-links');
    for (const link of paper.links || []) {
      const anchor = element('a');
      anchor.href = link.url;
      if (typeof link.label === 'string') anchor.textContent = link.label;
      else appendLocalized(anchor, link.label);
      links.appendChild(anchor);
    }
    if (paper.summary) {
      const switcher = element('div', 'paper-switch');
      const inner = element('div', 'paper-switch-inner');
      const back = element('div', 'paper-face paper-back');
      back.id = 'paper-summary-' + paper.id;
      back.setAttribute('aria-labelledby', title.id);
      front.setAttribute('aria-hidden', 'false');
      back.setAttribute('aria-hidden', 'true');
      back.inert = true;
      const summary = element('div', 'paper-summary');
      appendLocalized(summary, paper.summary, 'p');
      back.appendChild(summary);

      function viewButton(face, label, target) {
        const button = element('button', 'paper-switch-toggle');
        button.type = 'button';
        button.dataset.paperFace = face;
        button.setAttribute('aria-controls', target);
        appendLocalized(button, label);
        return button;
      }
      const overview = viewButton('summary', { en: 'TL;DR', zh: 'TL;DR' }, back.id);
      overview.setAttribute('aria-expanded', 'false');
      links.appendChild(overview);
      front.appendChild(links);
      const backActions = element('div', 'paper-links paper-back-actions');
      backActions.appendChild(viewButton('details', { en: 'Back', zh: '返回' }, front.id));
      back.appendChild(backActions);
      inner.append(front, back);
      switcher.appendChild(inner);
      details.appendChild(switcher);
    } else {
      if (links.childNodes.length) front.appendChild(links);
      details.appendChild(front);
    }
    row.append(imageCell, details);
    return row;
  }

  function render(papers) {
    const content = document.createDocumentFragment();
    for (const group of groups) {
      const entries = papers.filter(paper => paper.group === group.id);
      if (!entries.length) continue;
      const chinese = document.documentElement.lang.startsWith('zh');
      for (const language of ['en', 'zh']) {
        const heading = element('div', language + ((language === 'zh') === chinese ? ' show' : '') + ' section-heading');
        heading.appendChild(element('h2', '', group[language]));
        content.appendChild(heading);
      }
      const table = element('table', 'pub_table');
      table.dataset.group = group.id;
      const body = element('tbody');
      for (const paper of entries) body.appendChild(renderPaper(paper));
      table.appendChild(body);
      content.appendChild(table);
    }
    if (!papers.length) {
      const empty = element('p', 'publications-status');
      appendLocalized(empty, { en: 'No publications yet.', zh: '暂无论文。' });
      content.appendChild(empty);
    }
    container.replaceChildren(content);
    container.setAttribute('aria-busy', 'false');
    document.dispatchEvent(new CustomEvent('publications:loaded', { detail: { container } }));
  }

  async function load() {
    try {
      const response = await fetch(dataURL, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Unable to load publications.json: HTTP ' + response.status);
      render(validate(await response.json()));
    } catch (error) {
      console.error('Publications:', error);
      const message = element('p', 'publications-status');
      message.setAttribute('role', 'alert');
      appendLocalized(message, { en: 'Publications could not be loaded. Please refresh to try again.', zh: '论文暂时无法加载，请刷新页面重试。' });
      container.replaceChildren(message);
      container.setAttribute('aria-busy', 'false');
    }
  }
  load();
})();
