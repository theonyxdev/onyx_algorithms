import {DOCUMENT, inject, Injectable} from '@angular/core';

/**
 * Umami Cloud: cookie-less, so no consent banner is needed, and it supports custom events and UTM reports.
 * The website id is public anyway (it ends up in every page), so it lives here, not in a secret.
 * Empty id = analytics off: nothing is loaded and track() does nothing.
 */
export const UMAMI_WEBSITE_ID = '813cf0f2-80b9-4d4f-9463-1b94da8ada0b';
const UMAMI_SCRIPT = 'https://cloud.umami.is/script.js';
/** Only the real site counts; localhost and previews stay out of the numbers. */
const COUNTED_DOMAIN = 'theonyxdev.github.io';

/** Everything the site reports. One place, so the dashboard and the code agree on the names. */
export type AnalyticsEvent =
  | 'game_run'
  | 'game_share'
  | 'code_tab'
  | 'code_copy'
  | 'code_download'
  | 'github_open';

type EventData = Record<string, string | number>;

interface Umami {
  track(event: string, data?: EventData): void;
}

@Injectable({providedIn: 'root'})
export class Analytics {
  private readonly document = inject(DOCUMENT);

  /** Adds the tracker script; page views (including SPA route changes) are then counted by Umami itself. */
  load(): void {
    if (!UMAMI_WEBSITE_ID) return;
    const script = this.document.createElement('script');
    script.defer = true;
    script.src = UMAMI_SCRIPT;
    script.dataset['websiteId'] = UMAMI_WEBSITE_ID;
    script.dataset['domains'] = COUNTED_DOMAIN;
    this.document.head.appendChild(script);
  }

  track(event: AnalyticsEvent, data?: EventData): void {
    const umami = (this.document.defaultView as (Window & {umami?: Umami}) | null)?.umami;
    umami?.track(event, data);
  }
}
