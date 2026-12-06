<?php
return [
    'indexing' => env('PORTFOLIO_INDEXING_ENABLED', false),
    'origin' => env('PORTFOLIO_PUBLIC_ORIGIN', ''),
    'hsts' => env('PORTFOLIO_HSTS_ENABLED', false),
    'csp_report_only' => env('PORTFOLIO_CSP_REPORT_ONLY', true),
];
