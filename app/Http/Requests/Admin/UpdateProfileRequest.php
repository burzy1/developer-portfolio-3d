<?php

namespace App\Http\Requests\Admin;

use App\Models\SocialLink;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin()
            && $this->user()->email === config('portfolio.owner_email');
    }

    public function rules(): array
    {
        return [
            'avatar' => ['sometimes', 'nullable', 'string', 'max:255', \App\Services\PublicMedia::imageRule()],
            'about_image' => ['sometimes', 'nullable', 'string', 'max:255', \App\Services\PublicMedia::imageRule()],


            'name' => [
                'required',
                'string',
                'max:100',
            ],

            'headline' => [
                'required',
                'string',
                'max:255',
            ],

            'introduction' => [
                'nullable',
                'string',
                'max:2000',
            ],

            'biography' => [
                'nullable',
                'string',
                'max:20000',
            ],

            'location' => [
                'nullable',
                'string',
                'max:150',
            ],

            'email' => [
                'nullable',
                'email',
                'max:254',
            ],

            'phone' => [
                'nullable',
                'regex:/^\+[1-9][0-9]{6,14}$/',
            ],

            'phone_display' => [
                'nullable',
                'string',
                'max:40',
            ],

            'whatsapp' => [
                'nullable',
                'regex:/^[1-9][0-9]{6,14}$/',
            ],

            'is_public' => [
                'required',
                'boolean',
            ],

            'show_email' => [
                'required',
                'boolean',
            ],

            'show_phone' => [
                'required',
                'boolean',
            ],

            'show_whatsapp' => [
                'required',
                'boolean',
            ],

            /* SOCIAL MEDIA VALIDATION */

            'social_links' => [
                'sometimes',
                'array',
                'max:7',
            ],

            'social_links.*' => [
                'required',
                'array:platform,label,url,is_active,sort_order',
            ],

            'social_links.*.platform' => [
                'required',
                'distinct',
                Rule::in(SocialLink::PLATFORMS),
            ],

            'social_links.*.label' => [
                'required',
                'string',
                'max:100',
            ],

            'social_links.*.url' => [
                'required',
                'string',
                'max:2048',

                function ($attribute, $value, $fail) {

                    $parts = explode('.', $attribute);

                    $platform = $this->input(
                        "social_links.{$parts[1]}.platform"
                    );

                    if ($platform === 'email') {

                        if (
                            !str_starts_with($value, 'mailto:')
                            || !filter_var(
                                substr($value, 7),
                                FILTER_VALIDATE_EMAIL
                            )
                        ) {
                            $fail('Enter a valid email link.');
                        }

                        return;
                    }

                    if (
                        !filter_var($value, FILTER_VALIDATE_URL)
                        || !in_array(
                            strtolower(
                                parse_url($value, PHP_URL_SCHEME) ?? ''
                            ),
                            ['http', 'https'],
                            true
                        )
                    ) {
                        $fail('Enter a valid HTTP or HTTPS URL.');
                    }
                },
            ],

            'social_links.*.is_active' => [
                'required',
                'boolean',
            ],

            'social_links.*.sort_order' => [
                'required',
                'integer',
                'min:0',
                'max:1000',
            ],
        ];
    }
}