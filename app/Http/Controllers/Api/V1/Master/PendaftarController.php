<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Master\SavePendaftarRequest;
use App\Models\Pendaftar;
use App\Services\Master\PendaftarService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PendaftarController extends ApiController
{
    public function __construct(private readonly PendaftarService $pendaftarService) {}

    /**
     * Display a listing of pendaftar.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'jenis_pendaftaran_id' => ['nullable', 'integer', 'exists:jenis_pendaftarans,id'],
            'jenis_kelamin' => ['nullable', Rule::in(['L', 'P'])],
            'status_pembayaran' => ['nullable', Rule::in(['belum_bayar', 'sudah_bayar', 'gagal'])],
        ]);

        $paginator = $this->pendaftarService->paginate(
            $request->integer('per_page', 10),
            $validated,
        );

        return $this->successResponse(
            'Data pendaftar berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Store a newly created pendaftar.
     */
    public function store(SavePendaftarRequest $request): JsonResponse
    {
        $pendaftar = $this->pendaftarService->create($request->validated());

        return $this->successResponse('Pendaftar berhasil dibuat.', $pendaftar, [], 201);
    }

    /**
     * Display the specified pendaftar.
     */
    public function show(Pendaftar $pendaftar): JsonResponse
    {
        return $this->successResponse(
            'Detail pendaftar berhasil diambil.',
            $pendaftar->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'jenisPendaftaran', 'user']),
        );
    }

    /**
     * Update the specified pendaftar.
     */
    public function update(SavePendaftarRequest $request, Pendaftar $pendaftar): JsonResponse
    {
        $pendaftar = $this->pendaftarService->update($pendaftar, $request->validated());

        return $this->successResponse('Pendaftar berhasil diperbarui.', $pendaftar);
    }

    /**
     * Update status pembayaran pendaftar.
     */
    public function updatePaymentStatus(Request $request, Pendaftar $pendaftar): JsonResponse
    {
        $validated = $request->validate([
            'status_pembayaran' => ['required', Rule::in(['belum_bayar', 'sudah_bayar', 'gagal'])],
        ]);

        $pendaftar = $this->pendaftarService->updatePaymentStatus(
            $pendaftar,
            (string) $validated['status_pembayaran'],
            $request->user()?->id,
        );

        return $this->successResponse('Status pembayaran berhasil diperbarui.', $pendaftar);
    }

    /**
     * Update status seleksi pendaftar.
     */
    public function updateSelectionStatus(Request $request, Pendaftar $pendaftar): JsonResponse
    {
        $validated = $request->validate([
            'status_seleksi' => ['required', Rule::in(['draft', 'submit', 'verifikasi', 'lulus', 'tidak_lulus'])],
        ]);

        $pendaftar = $this->pendaftarService->updateSelectionStatus(
            $pendaftar,
            (string) $validated['status_seleksi'],
        );

        return $this->successResponse('Status seleksi berhasil diperbarui.', $pendaftar);
    }

    /**
     * Remove the specified pendaftar.
     */
    public function destroy(Pendaftar $pendaftar): JsonResponse
    {
        $this->pendaftarService->delete($pendaftar);

        return $this->successResponse('Pendaftar berhasil dihapus.');
    }
}
