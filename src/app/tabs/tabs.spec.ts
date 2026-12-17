import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Tabs } from './tabs';

@Component({ template: '' })
class RouteTarget {}

describe('Tabs', () => {
  let component: Tabs;
  let fixture: ComponentFixture<Tabs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tabs],
      providers: [provideRouter([{ path: 'poc', component: RouteTarget }])],
    }).compileComponents();

    fixture = TestBed.createComponent(Tabs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should keep the scrolled tab strip in place when a tab is focused', async () => {
    const root = fixture.nativeElement as HTMLElement;
    const scroller = root.querySelector<HTMLElement>('nav')!;
    const poc = Array.from(root.querySelectorAll<HTMLAnchorElement>('a')).find(
      (link) => link.textContent?.trim() === 'POC',
    )!;

    scroller.scrollLeft = 120;
    poc.focus();
    await fixture.whenStable();

    expect(scroller.scrollLeft).toBe(120);
  });

  it('should mark the active tab from the current route', async () => {
    await TestBed.inject(Router).navigateByUrl('/poc');
    await fixture.whenStable();
    fixture.detectChanges();

    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('a'));
    const poc = links.find((link) => link.textContent?.trim() === 'POC');
    const html = links.find((link) => link.textContent?.trim() === 'HTML');

    expect(poc?.classList).toContain('is-active');
    expect(poc?.getAttribute('aria-current')).toBe('page');
    expect(html?.classList).not.toContain('is-active');
  });

  it('should link to every question category', () => {
    // `links` is protected, so reach it through the instance by index signature
    const routes = component['links'].map((link) => link.route);
    expect(routes).toEqual([
      '/html',
      '/system-design',
      '/css',
      '/angular',
      '/javascript',
      '/performance',
      '/rxjs',
      '/signals',
      '/misc',
      '/poc',
      '/behavioural',
    ]);
  });
});
