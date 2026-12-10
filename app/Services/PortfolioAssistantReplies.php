<?php

namespace App\Services;

final class PortfolioAssistantReplies
{
    public function isStartingPoint(string $question): bool
    {
        $phrase = mb_strtolower(trim(preg_replace('/\s+/u', ' ', $question) ?? '', " \t\n\r?!.,"));

        return (bool) preg_match('/\A(?:which(?: of (?:those|these)(?: projects)?| project)? should i (?:look at|view|read|explore|open|check(?: out)) first|which (?:one|project) should i start with|which (?:project|one) to (?:look at|view|read|explore|open|check(?: out)) first|which one first|where should i start|recommend one(?: of (?:those|these)(?: projects)?)?)\z/u', $phrase);
    }

    public function startingPoint(?string $previous, PortfolioKnowledge $knowledge, PublishedProjectEvidence $evidence): array
    {
        $previous = trim($previous ?? '');
        if ($previous !== '') {
            // Rebuild sources from published records, never from URLs supplied by the visitor.
            $exact = $evidence->answer($previous);
            $sources = $exact !== null
                ? $exact['sources']
                : $this->sources($knowledge->search($previous, $knowledge->entries()));
            foreach ($sources as $source) {
                if ($source['type'] !== 'project' || ! preg_match('~\A/projects/[a-z0-9-]+\z~D', $source['url'])) {
                    continue;
                }
                $stack = $source['technologies'];
                $reason = $stack ? ' The case study lists: '.$stack.'.' : '';
                return $this->response(
                    'Start with **'.$source['title'].'**, the first matching published project in the list.'.$reason,
                    [$source],
                    $previous,
                );
            }
        }

        return $this->response('Which projects are you comparing? Try asking “What has Burhan built with Laravel?” first, then ask which one to look at.');
    }

    public function sources(array $matches): array
    {
        return array_map(static fn (array $entry) => [
            'title' => $entry['title'],
            'url' => $entry['url'],
            'type' => $entry['type'],
            'technologies' => $entry['type'] === 'project' ? ($entry['technologies'] ?? '') : null,
        ], array_slice($matches, 0, 12));
    }

    public function response(string $answer, array $sources = [], ?string $context = null, string $mode = 'local'): array
    {
        return [
            'answer' => $answer,
            'mode' => $mode,
            'fallback_reason' => null,
            'context' => $context === null ? null : mb_substr($context, 0, 1000),
            'sources' => $sources,
        ];
    }
}
