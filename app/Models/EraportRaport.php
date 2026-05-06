<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EraportRaport extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'pendaftar_id',
        'tahun_ajaran_id',
        'kelas_id',
        'semester',
        'status',
        'catatan_wali_kelas',
        'catatan_kepala_sekolah',
        'berat_badan',
        'tinggi_badan',
        'kehadiran_sakit',
        'kehadiran_izin',
        'kehadiran_alpha',
        'sync_start_month',
        'sync_months_count',
        'sync_period_start_date',
        'sync_period_end_date',
        'synced_from_daily_at',
        'validated_by',
        'validated_at',
        'published_by',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'semester' => 'integer',
            'berat_badan' => 'decimal:2',
            'tinggi_badan' => 'integer',
            'kehadiran_sakit' => 'integer',
            'kehadiran_izin' => 'integer',
            'kehadiran_alpha' => 'integer',
            'sync_months_count' => 'integer',
            'sync_period_start_date' => 'date',
            'sync_period_end_date' => 'date',
            'synced_from_daily_at' => 'datetime',
            'validated_at' => 'datetime',
            'published_at' => 'datetime',
        ];
    }

    public function pendaftar(): BelongsTo
    {
        return $this->belongsTo(Pendaftar::class);
    }

    public function tahunAjaran(): BelongsTo
    {
        return $this->belongsTo(TahunAjaran::class);
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function validator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    public function publisher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'published_by');
    }

    public function details(): HasMany
    {
        return $this->hasMany(EraportRaportDetail::class)->orderBy('urutan');
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(EraportActivityLog::class)->latest('id');
    }
}


