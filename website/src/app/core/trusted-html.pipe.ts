import {inject, Pipe, PipeTransform} from '@angular/core';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';

/**
 * Marks HTML as trusted. Only for the catalog: it is rendered from this repository's own
 * Markdown and code at build time, never from user input.
 */
@Pipe({name: 'trustedHtml'})
export class TrustedHtmlPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }
}
