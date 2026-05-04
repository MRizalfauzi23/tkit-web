<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Concerns\HasTeams;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Laravel\Fortify\TwoFactorAuthenticatable;

#[Fillable(['name', 'username', 'email', 'phone', 'password', 'role', 'is_active', 'current_team_id'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasTeams, Notifiable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function pendaftar(): HasOne
    {
        return $this->hasOne(Pendaftar::class);
    }

    public function verifiedPembayaranSeleksis(): HasMany
    {
        return $this->hasMany(PembayaranSeleksi::class, 'verified_by');
    }

    public function refreshTokens(): HasMany
    {
        return $this->hasMany(ApiRefreshToken::class);
    }

    public function fcmDeviceTokens(): HasMany
    {
        return $this->hasMany(FcmDeviceToken::class);
    }

    public function validatedEraports(): HasMany
    {
        return $this->hasMany(EraportRaport::class, 'validated_by');
    }

    public function publishedEraports(): HasMany
    {
        return $this->hasMany(EraportRaport::class, 'published_by');
    }

    public function eraportObservasis(): HasMany
    {
        return $this->hasMany(EraportObservasi::class, 'guru_id');
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }

    public function hasRole(string $role): bool
    {
        return $this->roles()
            ->where('slug', $role)
            ->orWhere('name', $role)
            ->exists();
    }

    public function isSuperAdmin(): bool
    {
        return (string) ($this->role ?? '') === 'superadmin'
            || ((int) $this->id === 1 && strtolower((string) $this->username) === 'admin')
            || $this->hasRole('superadmin');
    }

    public function hasPermission(string $permission): bool
    {
        return $this->roles()
            ->whereHas('permissions', function ($query) use ($permission): void {
                $query->where('slug', $permission)
                    ->orWhere('name', $permission);
            })
            ->exists();
    }
}
