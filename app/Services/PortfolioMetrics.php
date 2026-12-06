<?php
namespace App\Services;
use Illuminate\Support\Facades\DB;
class PortfolioMetrics {
    public function record(string $metric, string $dimension = 'all'): void {
        if (!config('portfolio_integrations.analytics_enabled')) return;
        try {
            $key = ['day'=>now()->toDateString(),'metric'=>$metric,'dimension'=>substr($dimension,0,150)];
            DB::table('portfolio_daily_metrics')->insertOrIgnore($key+['total'=>0]);
            DB::table('portfolio_daily_metrics')->where($key)->increment('total');
        } catch (\Throwable) { /* Analytics must not interrupt the website. */ }
    }
    public function snapshot(): array {
        $from=now()->subDays(29)->toDateString();
        $base=DB::table('portfolio_daily_metrics')->where('day','>=',$from);
        return [
            'days'=>30,
            'totals'=>(clone $base)->selectRaw('metric, SUM(total) as total')->groupBy('metric')->pluck('total','metric'),
            'pages'=>(clone $base)->where('metric','page_view')->selectRaw('dimension, SUM(total) as total')->groupBy('dimension')->orderByDesc('total')->limit(20)->get(),
            'daily'=>(clone $base)->where('metric','page_view')->selectRaw('day, SUM(total) as total')->groupBy('day')->orderBy('day')->get(),
            'inquiries'=>\App\Models\ContactInquiry::query()->where('created_at','>=',now()->startOfDay()->subDays(29))->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total','status'),
        ];
    }
}
