<?php

namespace App\Services;

use App\Models\Project;

final class PublishedProjectEvidence
{
    private const MAX_SOURCES = 8;

    private const ALIASES = [
        'node js' => 'node.js',
        'nodejs' => 'node.js',
        'react js' => 'react',
        'react.js' => 'react',
        'reactjs' => 'react',
        'express' => 'express.js',
        'express js' => 'express.js',
        'expressjs' => 'express.js',
        'tailwind' => 'tailwind css',
        'tailwindcss' => 'tailwind css',
        'inertia.js' => 'inertia',
        'inertiajs' => 'inertia',
        'inertia js' => 'inertia',
        'postgres' => 'postgresql',
        'go language' => 'go',
        'golang' => 'go',
    ];

    /**
     * Handle explicit requests for published project evidence only.
     * Returning null leaves other questions with the normal assistant.
     */
    public function answer(string $question): ?array
    {
        $terms = $this->requestedTechnologies($question);

        if ($terms === null) {
            return null;
        }

        if ($terms === []) {
            return $this->response(
                'Ask for one to three technologies by name, for example: What has Burhan built with Laravel?',
                $question,
            );
        }

        $sources = [];
        $more = false;

        // Use the same publication scope as the project's public details route.
        // Never use an external or model-generated URL as an evidence link.
        $projects = Project::published()->ordered()
            ->with(['technologies' => fn ($query) => $query->where('technologies.is_active', true), 'caseStudy'])
            ->lazy(75);

        foreach ($projects as $project) {
            if (! preg_match('/^[a-z0-9-]+$/D', $project->slug)) {
                continue;
            }

            $labels = $this->publishedLabels($project);
            $evidence = $this->matchingLabels($terms, $labels);
            if ($evidence === null) {
                continue;
            }

            if (count($sources) >= self::MAX_SOURCES) {
                $more = true;
                break;
            }

            $sources[] = [
                'title' => $project->title,
                'url' => '/projects/'.$project->slug,
                'type' => 'project',
                'technologies' => implode(', ', $evidence),
            ];
        }

        if ($sources === []) {
            return $this->response(
                'I could not find a published case study documenting that technology combination. I can only confirm what is listed in the public project records.',
                $question,
            );
        }

        $intro = $more
            ? 'Here are the first eight published case studies with matching technology evidence:'
            : 'I found matching technology evidence in these published case studies:';
        $lines = array_map(static fn (array $source) => '- '.$source['title'].': '.$source['technologies'], $sources);

        return $this->response($intro."\n\n".implode("\n", $lines), $question, $sources);
    }

    /** @return list<string>|null Null means not an explicit evidence request. */
    private function requestedTechnologies(string $question): ?array
    {
        $prefix = '/\A(?:(?:what\s+(?:has\s+burhan\s+built|have\s+you\s+built|did\s+you\s+build|you\s+built|burhan\s+built))\s+(?:with|using)|(?:show|list|find)\s+(?:me\s+)?(?:the\s+)?(?:published\s+)?(?:case\s+studies|projects)\s+(?:using|with|built\s+with|that\s+use))\s+(.+)\z/iu';

        if (! preg_match($prefix, trim($question), $match)) {
            return null;
        }

        $query = rtrim(trim($match[1]), " .!?");
        $parts = preg_split('/\s*,\s*(?:and\s+)?|\s+and\s+/iu', $query) ?: [];

        if ($parts === [] || count($parts) > 3 || preg_match('/\bor\b/iu', $query)) {
            return [];
        }

        $terms = [];
        foreach ($parts as $part) {
            $part = trim($part);
            if (! preg_match('/\A[\p{L}\p{N}][\p{L}\p{N}\s.+#_\/-]{0,59}\z/u', $part)) {
                return [];
            }
            $terms[] = $this->normalize($part);
        }

        return array_values(array_unique($terms));
    }

    /** @return list<string> */
    private function publishedLabels(Project $project): array
    {
        $labels = [...$project->technologies->pluck('name')->all(), ...($project->additional_technologies ?? [])];

        foreach (($project->caseStudy?->architecture ?? []) as $stage) {
            if (is_array($stage) && is_array($stage['technologies'] ?? null)) {
                foreach ($stage['technologies'] as $technology) {
                    $labels[] = $technology;
                }
            }
        }

        $clean = [];
        foreach ($labels as $label) {
            if (is_string($label)) {
                $label = mb_substr(trim(preg_replace('/\s+/u', ' ', strip_tags($label)) ?? ''), 0, 120);
                if ($label !== '') {
                    $clean[] = $label;
                }
            }
        }

        return array_values(array_unique($clean));
    }

    /** @return list<string>|null */
    private function matchingLabels(array $terms, array $labels): ?array
    {
        $evidence = [];
        foreach ($terms as $term) {
            $matched = false;
            foreach ($labels as $label) {
                $key = $this->normalize($label);
                // A generic name can match a versioned record (Laravel 13).
                // An explicitly requested version only matches that exact version.
                $unversioned = preg_replace('/\s+v?\d+(?:\.\d+)*(?:\.x)?\z/u', '', $key) ?? $key;
                if ($key === $term || $this->normalize($unversioned) === $term) {
                    $evidence[] = $label;
                    $matched = true;
                    break;
                }
            }
            if (! $matched) {
                return null;
            }
        }

        return array_values(array_unique($evidence));
    }

    private function normalize(string $value): string
    {
        $value = mb_strtolower(trim(preg_replace('/\s+/u', ' ', $value) ?? ''));
        return self::ALIASES[$value] ?? $value;
    }

    private function response(string $answer, string $question, array $sources = []): array
    {
        return [
            'answer' => $answer,
            'mode' => 'local',
            'fallback_reason' => null,
            'context' => mb_substr($question, 0, 1000),
            'sources' => $sources,
        ];
    }
}
