<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
class PortfolioMedia extends Model
{
    use HasUuids;
    protected $table = 'portfolio_media';
    protected $fillable = ['path','original_name','mime_type','size','is_public','uploaded_by'];
    protected $hidden = ['path'];
    protected function casts(): array { return ['is_public'=>'boolean','size'=>'integer']; }
}
