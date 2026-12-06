<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Profile extends Model
{
    protected $fillable = [
        'name',
        'headline',
        'introduction',
        'biography',
        'location',
        'avatar',
        'about_image',
        'email',
        'phone',
        'phone_display',
        'whatsapp',
        'is_public',
        'show_email',
        'show_phone',
        'show_whatsapp',
    ];

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
            'show_email' => 'boolean',
            'show_phone' => 'boolean',
            'show_whatsapp' => 'boolean',
        ];
    }

    /* PROFILE OWNER */

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /* ALL SOCIAL LINKS */

    public function socialLinks(): HasMany
    {
        return $this->hasMany(SocialLink::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /* PUBLIC SOCIAL LINKS */

    public function activeSocialLinks(): HasMany
    {
        return $this->socialLinks()
            ->where('is_active', true);
    }
}