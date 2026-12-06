<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class ContactInquiry extends Model
{
    protected $fillable = ['inquiry_type','name','email','company','phone','service','budget','timeline','subject','message','consented_at','status'];
    protected function casts(): array { return ['consented_at'=>'datetime']; }
}
