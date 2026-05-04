<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PembayaranSeleksi extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'pendaftar_id',
        'biaya_id',
        'verified_by',
        'kode_pembayaran',
        'nominal_tagihan',
        'nominal_bayar',
        'tanggal_bayar',
        'metode_pembayaran',
        'bukti_pembayaran_path',
        'status_pembayaran',
        'gateway_provider',
        'gateway_order_id',
        'gateway_transaction_id',
        'gateway_transaction_status',
        'gateway_redirect_url',
        'gateway_snap_token',
        'gateway_last_payload',
        'verified_at',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'nominal_tagihan' => 'decimal:2',
            'nominal_bayar' => 'decimal:2',
            'tanggal_bayar' => 'date',
            'verified_at' => 'datetime',
            'gateway_last_payload' => 'array',
        ];
    }

    public function pendaftar(): BelongsTo
    {
        return $this->belongsTo(Pendaftar::class);
    }

    public function biaya(): BelongsTo
    {
        return $this->belongsTo(Biaya::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}


