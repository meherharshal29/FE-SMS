import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  importProvidersFrom
} from '@angular/core';

import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import {
  IMAGE_LOADER,
  ImageLoaderConfig
} from '@angular/common';

import { provideAnimations } from '@angular/platform-browser/animations';

import { provideToastr } from 'ngx-toastr';

import { FormsModule } from '@angular/forms';

import {
  NgxUiLoaderModule,
  SPINNER
} from 'ngx-ui-loader';

import { provideLottieOptions } from 'ngx-lottie';

import { routes } from './app.routes';
import { authInterceptor } from './auth/interceptors/interceptor-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // Forces all route transitions to scroll back to the top of the viewport safely
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled'
      })
    ),

    // Registers HTTP Client with your token interceptor pipeline
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    provideAnimations(),

    provideToastr({
      timeOut: 1500,
      positionClass: 'toast-top-right',
      progressBar: true,
      newestOnTop: true,
      preventDuplicates: true,
      easing: 'ease-in-out',
      easeTime: 300,
      toastClass: 'ngx-toastr',
      iconClasses: {
        error: 'toast-error',
        info: 'toast-info',
        success: 'toast-success',
        warning: 'toast-warning'
      }
    }),

    {
      provide: IMAGE_LOADER,
      useValue: (config: ImageLoaderConfig) => {
        const src = config.src || '';

        if (src.startsWith('http')) {
          return src;
        }

        return `/uploads/${src}`;
      }
    },

    importProvidersFrom(
      FormsModule,

      NgxUiLoaderModule.forRoot({
        fgsType: SPINNER.fadingCircle,
        fgsColor: '#a78bfa',
        hasProgressBar: false,
        blur: 0
      })
    ),

    provideLottieOptions({
      player: () => import('lottie-web')
    })
  ]
};