import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'urunler',
    loadComponent: () => import('./pages/services/services').then((m) => m.ServicesPage),
  },
  {
    path: 'urunler/:id',
    loadComponent: () =>
      import('./pages/product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
    path: 'sepetim',
    loadComponent: () => import('./pages/cart/cart').then((m) => m.CartPage),
  },
  {
    path: 'surec',
    loadComponent: () => import('./pages/process/process').then((m) => m.Process),
  },
  {
    path: 'hakkimizda',
    loadComponent: () => import('./pages/about/about').then((m) => m.About),
  },
  {
    path: 'sss',
    loadComponent: () => import('./pages/faq/faq').then((m) => m.Faq),
  },
  {
    path: 'blog',
    loadComponent: () => import('./pages/blog/blog').then((m) => m.Blog),
  },
  {
    path: 'teknik-destek',
    loadComponent: () =>
      import('./pages/technical-support/technical-support').then((m) => m.TechnicalSupport),
  },
  {
    path: 'iletisim',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
  },
  {
    path: 'politika/:slug',
    loadComponent: () => import('./pages/policy/policy').then((m) => m.Policy),
  },
  {
    path: 'operasyon',
    loadComponent: () => import('./pages/operasyon/operasyon').then((m) => m.Operasyon),
  },
  {
    path: 'admin',
    redirectTo: 'operasyon',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
