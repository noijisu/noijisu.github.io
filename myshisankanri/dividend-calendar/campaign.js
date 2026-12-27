const sources = new Set(['x_video', 'x_image', 'creator_1', 'creator_2', 'creator_3', 'creator_4', 'creator_5']);
const requestedSource = new URLSearchParams(location.search).get('src');
const source = sources.has(requestedSource) ? requestedSource : 'balwrk';

const playLink = document.querySelector('[data-play-store]');
const playUrl = new URL(playLink.href);
playUrl.searchParams.set('referrer', new URLSearchParams({
  utm_source: source,
  utm_campaign: 'dividend_calendar',
}).toString());
playLink.href = playUrl.href;
