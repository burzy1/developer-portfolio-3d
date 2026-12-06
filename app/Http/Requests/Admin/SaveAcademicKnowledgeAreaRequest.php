<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class SaveAcademicKnowledgeAreaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        return [

            'title' => [
                'required', 'string', 'max:255',
            ],

            'description' => [
                'required', 'string', 'max:10000',
            ],

            'icon' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-zA-Z0-9_-]+$/',
            ],

            'subjects' => [
                'present', 'array', 'max:100',
            ],

            'subjects.*' => [
                'required',
                'string',
                'max:255',
                'distinct',
            ],

            'is_active' => [
                'required', 'boolean',
            ],

            'sort_order' => [
                'required',
                'integer',
                'between:0,10000',
            ],
        ];
    }
}