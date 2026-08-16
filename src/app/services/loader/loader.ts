import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class LoaderService {

    isLoading = signal<boolean>(false);
    progress = signal<number>(0);
    isSuccess = signal<boolean>(false);

    private intervalId: any;

    // 1. Start the 0-95% Counter (Waiting for API response)
    start() {
        this.reset();
        this.isLoading.set(true);

        this.intervalId = setInterval(() => {
            this.progress.update(current => {
                // Hold at 95% until explicitly completed by the API call
                if (current >= 95) return 95;

                // Fast start, slow end easing logic
                const increment = current < 50 ? 4 : (current < 80 ? 1 : 0.3);
                return parseFloat((current + increment).toFixed(1));
            });
        }, 30);
    }

    // 2. Smoothly Count the rest of the way (95% -> 100%)
    animateTo100(): Promise<void> {
        if (this.intervalId) clearInterval(this.intervalId);

        return new Promise((resolve) => {
            // Fast interval updates (15ms) for a snappy finish look
            this.intervalId = setInterval(() => {
                this.progress.update(current => {
                    if (current >= 100) {
                        clearInterval(this.intervalId);
                        this.isSuccess.set(true);

                        // Give the user a brief moment (400ms) to see 100% success state before completing
                        setTimeout(() => {
                            resolve();
                        }, 1000);

                        return 100;
                    }

                    return current + 2;
                });
            }, 15);
        });
    }

    // 3. Reset everything back to baseline states
    reset() {
        this.isLoading.set(false);
        this.progress.set(0);
        this.isSuccess.set(false);
        if (this.intervalId) clearInterval(this.intervalId);
    }
}