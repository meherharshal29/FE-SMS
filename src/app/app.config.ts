import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { NgxUiLoaderModule, SPINNER } from 'ngx-ui-loader';
import { provideLottieOptions } from 'ngx-lottie';

import { routes } from './app.routes';
import { authInterceptor } from './auth/interceptors/interceptor-interceptor';
import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';

export const appConfig: ApplicationConfig = {
  providers: [
    // Routing with scroll restoration
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      })
    ),

    // HTTP Client with Auth Interceptor
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    provideAnimations(),

    // Toastr Notifications
    provideToastr({
      timeOut: 1500,
      positionClass: 'toast-top-right',
      progressBar: true,
      newestOnTop: true,
      preventDuplicates: true,
      easing: 'ease-in-out',
      easeTime: 300,
    }),

    // Custom Image Loader
    {
      provide: IMAGE_LOADER,
      useValue: (config: ImageLoaderConfig) => {
        const src = config.src || '';
        return src.startsWith('http') || src.startsWith('https')
          ? src
          : `/uploads/${src}`;
      },
    },

    // Third-party Modules
    importProvidersFrom(
      FormsModule,
      NgxUiLoaderModule.forRoot({
        fgsType: SPINNER.fadingCircle,
        fgsColor: '#a78bfa',
        hasProgressBar: false,
        blur: 0,
      })
    ),

    // Lottie Animation
    provideLottieOptions({
      player: () => import('lottie-web'),
    }),

    // Optional: Global Error Listeners (only if you need browser-level error handling)
    // provideBrowserGlobalErrorListeners(),
  ],
};