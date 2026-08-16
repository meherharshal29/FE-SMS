// Location: /src/environments/environment.ts (or environment.development.ts)
export const environment = {
    production: false,
    productionMode: 'development',

    // Local Backend API Targeting XAMPP Core Pipelines
    serverUrl: 'http://localhost/SMS/sms-api/',
    apiUrl: 'http://localhost/SMS/sms-api/api',

    // Local Angular Development Port Signature
    frontendUrl: 'http://localhost:4200',

    enableDebugLogs: true,
    stripePublicKey: 'pk_test_yourDevKeyHere12345'
};