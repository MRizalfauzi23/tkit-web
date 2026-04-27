<?php

namespace App\Http\Controllers\Api\V1\Ppdb;

use App\Http\Controllers\Api\V1\ApiController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\Village;

class RegionController extends ApiController
{
    public function provinces(): JsonResponse
    {
        $items = Province::query()
            ->select(['code', 'name'])
            ->orderBy('name')
            ->get();

        return $this->successResponse('Daftar provinsi berhasil diambil.', $items);
    }

    public function cities(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'province_code' => ['required', 'string', 'size:2'],
        ]);

        $items = City::query()
            ->select(['code', 'name', 'province_code'])
            ->where('province_code', $validated['province_code'])
            ->orderBy('name')
            ->get();

        return $this->successResponse('Daftar kabupaten/kota berhasil diambil.', $items);
    }

    public function districts(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'city_code' => ['required', 'string', 'size:4'],
        ]);

        $items = District::query()
            ->select(['code', 'name', 'city_code'])
            ->where('city_code', $validated['city_code'])
            ->orderBy('name')
            ->get();

        return $this->successResponse('Daftar kecamatan berhasil diambil.', $items);
    }

    public function villages(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'district_code' => ['required', 'string', 'size:6'],
        ]);

        $items = Village::query()
            ->select(['code', 'name', 'district_code'])
            ->where('district_code', $validated['district_code'])
            ->orderBy('name')
            ->get();

        return $this->successResponse('Daftar desa/kelurahan berhasil diambil.', $items);
    }
}
