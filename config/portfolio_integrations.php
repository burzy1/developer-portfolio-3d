<?php
return [
    'gemini_daily_limit' => max(1, (int) env('PORTFOLIO_GEMINI_DAILY_LIMIT', 30)),
    'ai_enabled' => env('PORTFOLIO_AI_ENABLED', false),
    'gemini_key' => env('GEMINI_API_KEY'),
    'gemini_model' => env('GEMINI_MODEL'),
    'github_username' => env('GITHUB_USERNAME', 'burzy1'),
    'analytics_enabled' => env('PORTFOLIO_ANALYTICS_ENABLED', true),
];
