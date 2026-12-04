import { describe, expect, it } from 'vitest'
import { countryName, digestWindow, isDigestHour, summarizeEvents, toDigestLead, torontoHour, windowLabel } from './daily-digest'

describe('9 am Toronto, summer and winter', () => {
  it('is 9 am at 14:00 UTC in winter (EST) and at 13:00 UTC in summer (EDT), and only then', () => {
    expect(isDigestHour(new Date('2026-12-04T14:00:00Z'))).toBe(true)
    expect(isDigestHour(new Date('2026-12-04T13:00:00Z'))).toBe(false) // 8 am in winter: the other cron tick skips
    expect(isDigestHour(new Date('2026-07-15T13:00:00Z'))).toBe(true)
    expect(isDigestHour(new Date('2026-07-15T14:00:00Z'))).toBe(false) // 10 am in summer
    expect(torontoHour(new Date('2026-12-04T05:00:00Z'))).toBe(0) // midnight must not come back as 24
  })
  it('the window is the 24 hours before the top of the hour, with the day before for comparison', () => {
    const w = digestWindow(new Date('2026-12-04T14:00:37Z'))
    expect(w.to.toISOString()).toBe('2026-12-04T14:00:00.000Z')
    expect(w.from.toISOString()).toBe('2026-12-03T14:00:00.000Z')
    expect(w.prevFrom.toISOString()).toBe('2026-12-02T14:00:00.000Z')
    expect(windowLabel(w.from, w.to)).toBe('Thu, Dec 3, 9:00 am to Fri, Dec 4, 9:00 am (Toronto time)')
  })
})

describe('summarizeEvents', () => {
  const dev = { id: 1, name: 'Rush Lanka' }
  const p = { id: 7, name: 'Rush Heights', slug: 'rush-heights' }
  const docs = [
    { event_type: 'view', session_id: 'a', traffic_source: 'organic_search', device_type: 'mobile', city: 'Colombo', project: p, developer: dev },
    { event_type: 'view', session_id: 'a', traffic_source: 'organic_search', device_type: 'mobile', city: 'Colombo', project: p, developer: dev },
    { event_type: 'view', session_id: 'b', traffic_source: null, device_type: 'desktop', city: 'Dubai', land: { id: 3, title: 'Plot 9', slug: 'plot-9' }, developer: dev },
    { event_type: 'brochure_download', session_id: 'a', project: p, developer: dev },
    { event_type: 'whatsapp_click', session_id: 'b', project: p, developer: dev },
    { event_type: 'lead_submitted', session_id: 'b', project: p, developer: dev },
  ]
  const s = summarizeEvents(docs)
  it('counts views, distinct visitors and contact clicks (the lead form is a lead, not a click)', () => {
    expect(s.views).toBe(3)
    expect(s.visitors).toBe(2)
    expect(s.contactClicks).toBe(2)
    expect(s.byType).toMatchObject({ view: 3, brochure_download: 1, whatsapp_click: 1, lead_submitted: 1 })
  })
  it('ranks listings and developers, keeps land apart, and falls back to direct traffic', () => {
    expect(s.listings[0]).toMatchObject({ name: 'Rush Heights', kind: 'project', views: 2, contacts: 3, developer: 'Rush Lanka' })
    expect(s.listings.find((l) => l.kind === 'land')).toMatchObject({ name: 'Plot 9', views: 1 })
    expect(s.developers[0]).toMatchObject({ name: 'Rush Lanka', views: 3, contacts: 3 })
    expect(s.sources.map((x) => [x.key, x.count])).toEqual([['direct', 4], ['organic_search', 2]])
    expect(s.cities[0]).toEqual({ label: 'Colombo', count: 2 })
  })
  it('handles an empty day', () => {
    expect(summarizeEvents([])).toMatchObject({ views: 0, visitors: 0, contactClicks: 0, listings: [], sources: [] })
  })
})

describe('leads', () => {
  it('shows the country name, how they asked and the Toronto time', () => {
    const l = toDigestLead({ name: 'Anna', source: 'brochure_request', origin: { country: 'lk', city: 'Colombo' }, listing_name: 'Rush Heights', developer_name: 'Rush Lanka', createdAt: '2026-12-04T03:12:00Z', message: '  hello \n there ' })
    expect(l).toMatchObject({ name: 'Anna', country: 'Sri Lanka', city: 'Colombo', how: 'Brochure request', listing: 'Rush Heights', developer: 'Rush Lanka', at: '10:12 pm', message: 'hello there' })
  })
  it('says so when the country or names are missing', () => {
    const l = toDigestLead({ createdAt: '2026-12-04T15:00:00Z' })
    expect(l).toMatchObject({ name: 'No name', country: 'Country not recorded', how: 'Request info', listing: 'Listing not recorded', developer: 'Developer not recorded' })
    expect(countryName('ZZ')).toBe('Unknown Region')
  })
})
