const CANONICAL_HOST = 'www.cmd-industriell.de';
const BASE_URL = `https://${CANONICAL_HOST}`;

const PAGE_META = {
  '/': {
    title: 'CMD Reinigungsservice | Professionelle Gebäudereinigung Augsburg',
    description:
      'CMD Industrielle Reinigung bietet professionelle Gebäudereinigung in Augsburg, Landsberg am Lech, Kaufbeuren und Umgebung. Wöchentliche, tägliche, einmalige Reinigung und Grundreinigung für Büros, Industrieanlagen und Gewerbe.',
  },
  '/shop': {
    title: 'Produkte - CMD Reinigungsprodukte | Professionelle Reinigungsmittel',
    description:
      'Professionelle Reinigungsmittel von CMD Industrielle Reinigung: Allzweckreiniger, Bodenreiniger, Fettlöser und Sanitärreiniger für Büro, Industrie und Gewerbe.',
  },
  '/impressum': {
    title: 'Impressum | CMD Industrielle Reinigung',
    description: 'Impressum und Anbieterkennzeichnung von CMD Industrielle Reinigung, Fuchstal.',
  },
  '/datenschutz': {
    title: 'Datenschutzerklärung | CMD Industrielle Reinigung',
    description:
      'Datenschutzerklärung von CMD Industrielle Reinigung: Informationen zur Verarbeitung Ihrer Daten gemäß DSGVO.',
  },
};

class MetaRewriter {
  constructor(meta, canonicalUrl) {
    this.meta = meta;
    this.canonicalUrl = canonicalUrl;
    this.canonicalInjected = false;
  }

  element(element) {
    if (element.tagName === 'title') {
      element.setInnerContent(this.meta.title);
    }
  }
}

class AttrRewriter {
  constructor(selectorMeta) {
    this.selectorMeta = selectorMeta;
  }

  element(element) {
    const { attr, value } = this.selectorMeta;
    element.setAttribute(attr, value);
  }
}

class HeadAppender {
  constructor(html) {
    this.html = html;
  }

  element(element) {
    element.append(this.html, { html: true });
  }
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  if (url.hostname === 'cmd-industriell.de') {
    url.hostname = CANONICAL_HOST;
    return Response.redirect(url.toString(), 301);
  }

  const response = await next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  const meta = PAGE_META[url.pathname];
  const canonicalUrl = `${BASE_URL}${url.pathname === '/' ? '' : url.pathname}`;
  const isKnownRoute = Boolean(meta);
  const effectiveMeta = meta || PAGE_META['/'];

  const headExtra = [
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}">`,
  ].join('');

  let rewriter = new HTMLRewriter()
    .on('title', new MetaRewriter(effectiveMeta))
    .on('meta[name="description"]', new AttrRewriter({ attr: 'content', value: effectiveMeta.description }))
    .on('meta[property="og:title"]', new AttrRewriter({ attr: 'content', value: effectiveMeta.title }))
    .on('meta[property="og:description"]', new AttrRewriter({ attr: 'content', value: effectiveMeta.description }))
    .on('meta[property="og:url"]', new AttrRewriter({ attr: 'content', value: canonicalUrl }))
    .on('meta[name="twitter:title"]', new AttrRewriter({ attr: 'content', value: effectiveMeta.title }))
    .on('meta[name="twitter:description"]', new AttrRewriter({ attr: 'content', value: effectiveMeta.description }))
    .on('head', new HeadAppender(headExtra));

  const rewritten = rewriter.transform(response);

  if (isKnownRoute) {
    return rewritten;
  }

  const body = await rewritten.text();
  return new Response(body, {
    status: 404,
    headers: rewritten.headers,
  });
}
