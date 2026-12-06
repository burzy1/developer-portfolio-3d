<?php

namespace App\Http\Requests\Admin;

use App\Models\Technology;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTechnologyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        $technology = $this->route('technology');

        $uniqueSlug = Rule::unique(
            'technologies',
            'slug'
        );

        if ($technology instanceof Technology) {

            $uniqueSlug->ignore($technology->id);
        }

        return [

            'category_id' => [
                'required',
                'integer',
                'exists:technology_categories,id',
            ],

            'name' => [
                'required',
                'string',
                'max:100',
            ],

            'slug' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                $uniqueSlug,
            ],

            'description' => [
                'required',
                'string',
                'max:5000',
            ],

            'icon' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-zA-Z0-9_-]+$/',
            ],

            'color' => [
                'required',
                'string',
                'regex:/^#(?:[a-fA-F0-9]{3}|[a-fA-F0-9]{6})$/',
            ],

            'status' => [
                'required',
                Rule::in(Technology::STATUSES),
            ],

            'featured' => [
                'required',
                'boolean',
            ],

            'is_active' => [
                'required',
                'boolean',
            ],

            'sort_order' => [
                'required',
                'integer',
                'min:0',
                'max:10000',
            ],

        ];
    }
}