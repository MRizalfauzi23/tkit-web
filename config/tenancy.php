<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Tenancy Mode
    |--------------------------------------------------------------------------
    |
    | Supported:
    | - path:      tenant via /{current_team}/...
    | - subdomain: tenant via {team}.{base_domain}
    | - hybrid:    support both
    |
    */
    'mode' => env('TENANCY_MODE', 'hybrid'),

    /*
    |--------------------------------------------------------------------------
    | Base Domain
    |--------------------------------------------------------------------------
    |
    | Example: tkit-web.test
    | Team slug "sdit" will resolve from host "sdit.tkit-web.test".
    |
    */
    'base_domain' => env('TENANCY_BASE_DOMAIN'),
];

