<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Rombel;

class Pendaftar extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tahun_ajaran_id',
        'gelombang_ppdb_id',
        'kelas_id',
        'rombel_id',
        'jenis_pendaftaran_id',
        'nomor_pendaftaran',
        'password_plaintext',
        'jalur_pendaftaran',
        'status_seleksi',
        'status_pembayaran',
        'payment_mode',
        'biaya_kebijakan_nominal',
        'biaya_kebijakan_catatan',
        'biaya_kebijakan_set_by',
        'biaya_kebijakan_set_at',
        'nama_lengkap',
        'nama_panggilan',
        'hobi',
        'cita_cita',
        'nik',
        'tempat_lahir',
        'tanggal_lahir',
        'jenis_kelamin',
        'alamat',
        'provinsi_code',
        'provinsi_nama',
        'kabupaten_code',
        'kabupaten_nama',
        'kecamatan_code',
        'kecamatan_nama',
        'desa_code',
        'desa_nama',
        'asal_sekolah_tipe',
        'asal_sekolah_lainnya',
        'nama_ayah',
        'tempat_lahir_ayah',
        'tanggal_lahir_ayah',
        'pekerjaan_ayah',
        'penghasilan_ayah',
        'pendidikan_ayah',
        'no_hp_ayah',
        'nama_ibu',
        'tempat_lahir_ibu',
        'tanggal_lahir_ibu',
        'pekerjaan_ibu',
        'penghasilan_ibu',
        'pendidikan_ibu',
        'no_hp_ibu',
        'prs_follow_up_note',
        'prs_follow_up_updated_at',
        'is_sdm_almultazam',
        'sdm_status',
        'sdm_unit_kerja',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_lahir' => 'date',
            'tanggal_lahir_ayah' => 'date',
            'tanggal_lahir_ibu' => 'date',
            'rombel_id' => 'integer',
            'prs_follow_up_updated_at' => 'datetime',
            'is_sdm_almultazam' => 'boolean',
            'biaya_kebijakan_nominal' => 'decimal:2',
            'biaya_kebijakan_set_by' => 'integer',
            'biaya_kebijakan_set_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tahunAjaran(): BelongsTo
    {
        return $this->belongsTo(TahunAjaran::class);
    }

    public function gelombangPpdb(): BelongsTo
    {
        return $this->belongsTo(GelombangPpdb::class);
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function rombel(): BelongsTo
    {
        return $this->belongsTo(Rombel::class);
    }

    public function jenisPendaftaran(): BelongsTo
    {
        return $this->belongsTo(JenisPendaftaran::class);
    }

    public function pembayaranSeleksis(): HasMany
    {
        return $this->hasMany(PembayaranSeleksi::class);
    }

    public function angketSessions(): HasMany
    {
        return $this->hasMany(AngketPendaftarSession::class);
    }

    public function angketJawabans(): HasMany
    {
        return $this->hasMany(AngketJawaban::class);
    }

    public function eraportRaports(): HasMany
    {
        return $this->hasMany(EraportRaport::class);
    }

    public function eraportObservasis(): HasMany
    {
        return $this->hasMany(EraportObservasi::class);
    }
}
