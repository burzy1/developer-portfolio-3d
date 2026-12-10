<?php

namespace App\Http\Controllers\Portfolio;

use App\Http\Controllers\Controller;
use App\Models\PortfolioContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LegalPagesController extends Controller
{
    private const KIND = 'legal-page';

    public function privacy(): Response
    {
        return Inertia::render('portfolio/privacy-policy', ['document' => $this->document('privacy-policy')]);
    }

    public function terms(): Response
    {
        return Inertia::render('portfolio/terms-and-conditions', ['document' => $this->document('terms-and-conditions')]);
    }

    public function edit(): Response
    {
        return Inertia::render('admin/legal-pages', [
            'privacy' => $this->document('privacy-policy'),
            'terms' => $this->document('terms-and-conditions'),
        ]);
    }

    public function update(Request $request, string $document): RedirectResponse
    {
        $defaults = config('portfolio_legal.'.$document);
        abort_unless(is_array($defaults), 404);

        $data = $request->validateWithBag($document, [
            'description' => ['required', 'string', 'max:300'],
            'sections' => ['required', 'array', 'list', 'size:'.count($defaults['sections'])],
            'sections.*' => ['required', 'array:heading,body'],
            'sections.*.heading' => ['required', 'string', 'max:100'],
            'sections.*.body' => ['required', 'string', 'max:5000'],
        ]);

        // Use stable, server-owned section IDs; the editor saves public plain text.
        $sections = [];
        foreach ($defaults['sections'] as $index => $section) {
            $sections[] = ['id' => $section['id'], ...$data['sections'][$index]];
        }

        PortfolioContent::query()->updateOrCreate(
            ['kind' => self::KIND, 'key' => $document],
            [
                'is_active' => true,
                'data' => ['description' => $data['description'], 'sections' => $sections],
            ],
        );

        return to_route('dashboard.legal-pages', status: 303);
    }

    private function document(string $key): array
    {
        $default = config('portfolio_legal.'.$key);
        $saved = PortfolioContent::query()
            ->where('kind', self::KIND)
            ->where('key', $key)
            ->where('is_active', true)
            ->first()?->data;

        return [
            'title' => $default['title'],
            'description' => $saved['description'] ?? $default['description'],
            'sections' => $saved['sections'] ?? $default['sections'],
        ];
    }
}
