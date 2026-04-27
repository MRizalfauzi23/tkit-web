<?php

namespace App\Services\Angket;

use App\Models\AngketPertanyaan;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class AngketPertanyaanService
{
    private const BANK_META_MARKER = '__BANK_META__';
    private const BANK_CHILD_MARKER = '__BANK_CHILD__';

    /**
     * Get paginated angket pertanyaan data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        $paginator = AngketPertanyaan::query()
            ->with('section.form')
            ->where(function ($query): void {
                $query
                    ->whereNull('help_text')
                    ->orWhere('help_text', 'not like', '%'.self::BANK_CHILD_MARKER.'%');
            })
            ->orderBy('angket_section_id')
            ->orderBy('urutan')
            ->paginate($perPage);

        $banks = $paginator->getCollection();
        $bankIds = $banks
            ->pluck('id')
            ->filter(static fn ($id): bool => (int) $id > 0)
            ->map(static fn ($id): int => (int) $id)
            ->values()
            ->all();

        if ($bankIds === []) {
            return $paginator;
        }

        $bankIdLookup = array_fill_keys($bankIds, true);
        $sectionIds = $banks
            ->pluck('angket_section_id')
            ->filter(static fn ($id): bool => (int) $id > 0)
            ->map(static fn ($id): int => (int) $id)
            ->unique()
            ->values()
            ->all();

        $generatedByType = [];
        $filledByType = [];
        AngketPertanyaan::query()
            ->where('help_text', 'like', self::BANK_CHILD_MARKER.'%')
            ->when(
                $sectionIds !== [],
                fn ($query) => $query->whereIn('angket_section_id', $sectionIds)
            )
            ->get(['help_text', 'tipe_pertanyaan'])
            ->each(function (AngketPertanyaan $child) use (&$generatedByType, &$filledByType, $bankIdLookup): void {
                $meta = $this->extractChildMeta($child->help_text);
                $bankId = (int) ($meta['bank_id'] ?? 0);
                if ($bankId <= 0 || ! isset($bankIdLookup[$bankId])) {
                    return;
                }

                $typeKey = trim((string) ($child->tipe_pertanyaan ?: ($meta['type'] ?? '')));
                if ($typeKey === '') {
                    return;
                }

                $generatedByType[$bankId] = $generatedByType[$bankId] ?? [];
                $generatedByType[$bankId][$typeKey] = (int) ($generatedByType[$bankId][$typeKey] ?? 0) + 1;

                if (! empty($meta['filled'])) {
                    $filledByType[$bankId] = $filledByType[$bankId] ?? [];
                    $filledByType[$bankId][$typeKey] = (int) ($filledByType[$bankId][$typeKey] ?? 0) + 1;
                }
            });

        $paginator->setCollection(
            $banks->map(function (AngketPertanyaan $bank) use ($generatedByType, $filledByType): AngketPertanyaan {
                $bank->setAttribute('generated_soal_per_tipe', $generatedByType[(int) $bank->id] ?? []);
                $bank->setAttribute('filled_soal_per_tipe', $filledByType[(int) $bank->id] ?? []);

                return $bank;
            }),
        );

        return $paginator;
    }

    /**
     * Create a new angket pertanyaan.
     */
    public function create(array $payload): AngketPertanyaan
    {
        $sectionId = (int) $payload['angket_section_id'];
        $jumlahSoalDefault = max((int) ($payload['jumlah_soal'] ?? 1), 1);
        $selectedTypes = array_values(array_unique(array_filter(array_map(
            static fn ($item): string => trim((string) $item),
            is_array($payload['tipe_pertanyaan'] ?? null) ? $payload['tipe_pertanyaan'] : [$payload['tipe_pertanyaan'] ?? ''],
        ), static fn ($item): bool => $item !== '')));
        if ($selectedTypes === []) {
            $selectedTypes = ['text'];
        }
        $jumlahSoalPerTipeRaw = is_array($payload['jumlah_soal_per_tipe'] ?? null) ? $payload['jumlah_soal_per_tipe'] : [];
        $jumlahSoalPerTipe = [];
        foreach ($selectedTypes as $selectedType) {
            $jumlahSoalPerTipe[$selectedType] = max((int) ($jumlahSoalPerTipeRaw[$selectedType] ?? $jumlahSoalDefault), 1);
        }

        $nextUrutan = AngketPertanyaan::query()
            ->where('angket_section_id', $sectionId)
            ->max('urutan');
        $itemPayload = $payload;
        unset($itemPayload['jumlah_soal'], $itemPayload['jumlah_soal_per_tipe'], $itemPayload['tipe_pertanyaan']);
        $itemPayload['tipe_pertanyaan'] = $selectedTypes[0];
        $itemPayload['urutan'] = isset($payload['urutan']) && (int) $payload['urutan'] > 0
            ? (int) $payload['urutan']
            : ((int) ($nextUrutan ?? 0) + 1);

        $labelBase = trim((string) ($payload['label_pertanyaan'] ?? ''));
        $itemPayload['label_pertanyaan'] = $labelBase !== '' ? $labelBase : 'Bank Soal';

        if (in_array($itemPayload['tipe_pertanyaan'], ['radio', 'checkbox', 'select'], true)) {
            if (! isset($itemPayload['opsi_jawaban']) || ! is_array($itemPayload['opsi_jawaban']) || count($itemPayload['opsi_jawaban']) < 2) {
                $itemPayload['opsi_jawaban'] = ['A', 'B', 'C', 'D'];
            }
        } else {
            $itemPayload['opsi_jawaban'] = null;
        }

        if (! empty($itemPayload['has_followup'])) {
            $itemPayload['followup_label'] = trim((string) ($itemPayload['followup_label'] ?? '')) !== ''
                ? $itemPayload['followup_label']
                : 'Jelaskan jawaban Anda';
            $itemPayload['followup_input_type'] = $itemPayload['followup_input_type'] ?? 'text';
        } else {
            $itemPayload['followup_label'] = null;
            $itemPayload['followup_input_type'] = null;
            $itemPayload['followup_required'] = false;
        }

        $itemPayload['help_text'] = $this->composeHelpText(
            $payload['help_text'] ?? null,
            [
                'selected_types' => $selectedTypes,
                'jumlah_soal_per_tipe' => $jumlahSoalPerTipe,
                'total_soal' => array_sum($jumlahSoalPerTipe),
            ],
        );

        return AngketPertanyaan::create($itemPayload)->load('section.form');
    }

    /**
     * Update angket pertanyaan.
     */
    public function update(AngketPertanyaan $angketPertanyaan, array $payload): AngketPertanyaan
    {
        unset($payload['jumlah_soal'], $payload['jumlah_soal_per_tipe']);
        $isBankChild = str_starts_with(trim((string) $angketPertanyaan->help_text), self::BANK_CHILD_MARKER);
        $selectedTypes = array_values(array_unique(array_filter(array_map(
            static fn ($item): string => trim((string) $item),
            is_array($payload['tipe_pertanyaan'] ?? null) ? $payload['tipe_pertanyaan'] : [$payload['tipe_pertanyaan'] ?? ''],
        ), static fn ($item): bool => $item !== '')));
        $payload['tipe_pertanyaan'] = $selectedTypes[0] ?? $angketPertanyaan->tipe_pertanyaan;
        $existingMeta = $this->extractMeta($angketPertanyaan->help_text);
        $jumlahSoalPerTipeRaw = is_array($payload['jumlah_soal_per_tipe'] ?? null) ? $payload['jumlah_soal_per_tipe'] : [];
        $jumlahSoalDefault = max((int) ($payload['jumlah_soal'] ?? 1), 1);
        $selectedTypesForMeta = $selectedTypes === [] ? [$angketPertanyaan->tipe_pertanyaan] : $selectedTypes;
        $jumlahSoalPerTipe = [];
        foreach ($selectedTypesForMeta as $selectedType) {
            $jumlahSoalPerTipe[$selectedType] = max((int) (
                $jumlahSoalPerTipeRaw[$selectedType]
                ?? ($existingMeta['jumlah_soal_per_tipe'][$selectedType] ?? $jumlahSoalDefault)
            ), 1);
        }

        $label = trim((string) ($payload['label_pertanyaan'] ?? ''));
        $payload['label_pertanyaan'] = $label !== '' ? $label : $angketPertanyaan->label_pertanyaan;

        if (empty($payload['urutan'])) {
            $payload['urutan'] = $angketPertanyaan->urutan;
        }

        if (in_array((string) $payload['tipe_pertanyaan'], ['radio', 'checkbox', 'select'], true)) {
            if (! isset($payload['opsi_jawaban']) || ! is_array($payload['opsi_jawaban']) || count($payload['opsi_jawaban']) < 2) {
                $payload['opsi_jawaban'] = $angketPertanyaan->opsi_jawaban ?: ['A', 'B', 'C', 'D'];
            }
        } else {
            $payload['opsi_jawaban'] = null;
        }

        if (! empty($payload['has_followup'])) {
            $payload['followup_label'] = trim((string) ($payload['followup_label'] ?? '')) !== ''
                ? $payload['followup_label']
                : ($angketPertanyaan->followup_label ?: 'Jelaskan jawaban Anda');
            $payload['followup_input_type'] = $payload['followup_input_type'] ?? ($angketPertanyaan->followup_input_type ?: 'text');
        } else {
            $payload['followup_label'] = null;
            $payload['followup_input_type'] = null;
            $payload['followup_required'] = false;
        }

        if ($isBankChild) {
            $childMeta = $this->extractChildMeta($angketPertanyaan->help_text);
            $bankId = (int) ($childMeta['bank_id'] ?? 0);
            $type = trim((string) ($childMeta['type'] ?? $payload['tipe_pertanyaan'] ?? $angketPertanyaan->tipe_pertanyaan));
            if ($bankId > 0 && $type !== '') {
                // Saat admin menyimpan dari builder, tandai child sudah terisi.
                $payload['help_text'] = $this->composeChildHelpText($bankId, $type, true);
            } else {
                // Fallback aman bila metadata lama tidak valid.
                $payload['help_text'] = $angketPertanyaan->help_text;
            }
        } else {
            $payload['help_text'] = $this->composeHelpText(
                $payload['help_text'] ?? $angketPertanyaan->help_text,
                [
                    'selected_types' => $selectedTypesForMeta,
                    'jumlah_soal_per_tipe' => $jumlahSoalPerTipe,
                    'total_soal' => array_sum($jumlahSoalPerTipe),
                ],
            );
        }

        $angketPertanyaan->update($payload);

        return $angketPertanyaan->refresh()->load('section.form');
    }

    /**
     * @return array{
     *   id:int,
     *   label:string,
     *   section:array{id:int,nama:string},
     *   is_required:bool,
     *   has_followup:bool,
     *   remaining:array<int,array{type:string,label:string,remaining:int}>,
     *   total_remaining:int,
     *   generated_questions:array<int,array{
     *      id:int,
     *      type:string,
     *      label_pertanyaan:string,
     *      urutan:int,
     *      opsi_jawaban:?array<int,string>,
     *      is_required:bool,
     *      is_active:bool,
     *      placeholder:?string,
     *      has_followup:bool,
     *      followup_label:?string,
     *      followup_input_type:?string,
     *      followup_required:bool
     *   }>
     * }
     */
    public function getBankSoalDetail(AngketPertanyaan $bank): array
    {
        $meta = $this->extractMeta($bank->help_text);
        $remaining = [];
        foreach ($meta['jumlah_soal_per_tipe'] as $type => $count) {
            $remaining[] = [
                'type' => $type,
                'label' => $this->humanizeType($type),
                'remaining' => max((int) $count, 0),
            ];
        }

        $generatedQuestions = AngketPertanyaan::query()
            ->where('angket_section_id', $bank->angket_section_id)
            ->where('help_text', 'like', self::BANK_CHILD_MARKER.'%')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get([
                'id',
                'tipe_pertanyaan',
                'label_pertanyaan',
                'urutan',
                'opsi_jawaban',
                'is_required',
                'is_active',
                'placeholder',
                'has_followup',
                'followup_label',
                'followup_input_type',
                'followup_required',
                'help_text',
            ])
            ->filter(function (AngketPertanyaan $item) use ($bank): bool {
                $childMeta = $this->extractChildMeta($item->help_text);

                return (int) ($childMeta['bank_id'] ?? 0) === (int) $bank->id;
            })
            ->map(static fn (AngketPertanyaan $item): array => [
                'id' => (int) $item->id,
                'type' => (string) $item->tipe_pertanyaan,
                'label_pertanyaan' => (string) $item->label_pertanyaan,
                'urutan' => (int) $item->urutan,
                'opsi_jawaban' => is_array($item->opsi_jawaban) ? array_values($item->opsi_jawaban) : null,
                'is_required' => (bool) $item->is_required,
                'is_active' => (bool) $item->is_active,
                'placeholder' => $item->placeholder !== null ? (string) $item->placeholder : null,
                'has_followup' => (bool) $item->has_followup,
                'followup_label' => $item->followup_label !== null ? (string) $item->followup_label : null,
                'followup_input_type' => $item->followup_input_type !== null ? (string) $item->followup_input_type : null,
                'followup_required' => (bool) $item->followup_required,
            ])
            ->values()
            ->all();

        return [
            'id' => (int) $bank->id,
            'label' => (string) $bank->label_pertanyaan,
            'section' => [
                'id' => (int) $bank->angket_section_id,
                'nama' => (string) optional($bank->section)->nama,
            ],
            'is_required' => (bool) $bank->is_required,
            'has_followup' => (bool) $bank->has_followup,
            'remaining' => $remaining,
            'total_remaining' => array_sum(array_map(static fn ($row): int => (int) $row['remaining'], $remaining)),
            'generated_questions' => $generatedQuestions,
        ];
    }

    /**
     * @return array{created_count:int, remaining:array<string,int>, created_ids:array<int,int>}
     */
    public function generateSoalFromBank(
        AngketPertanyaan $bank,
        string $type,
        int $count,
        ?string $labelPrefix = null,
    ): array {
        $meta = $this->extractMeta($bank->help_text);
        $remainingPerType = $meta['jumlah_soal_per_tipe'];
        $type = trim($type);
        $remaining = (int) ($remainingPerType[$type] ?? 0);
        $createCount = min(max($count, 1), max($remaining, 0));

        if ($createCount <= 0) {
            return [
                'created_count' => 0,
                'remaining' => $remainingPerType,
                'created_ids' => [],
            ];
        }

        $nextUrutan = (int) (
            AngketPertanyaan::query()
                ->where('angket_section_id', $bank->angket_section_id)
                ->max('urutan') ?? 0
        );

        $createdIds = [];
        $prefix = trim((string) $labelPrefix);
        $labelBase = $prefix !== '' ? $prefix : ('Soal '.$this->humanizeType($type));

        for ($i = 1; $i <= $createCount; $i++) {
            $nextUrutan++;
            $child = AngketPertanyaan::query()->create([
                'angket_section_id' => $bank->angket_section_id,
                'kode' => null,
                'label_pertanyaan' => $labelBase.' '.$i,
                'tipe_pertanyaan' => $type,
                'is_required' => (bool) $bank->is_required,
                'urutan' => $nextUrutan,
                'opsi_jawaban' => in_array($type, ['radio', 'checkbox', 'select'], true)
                    ? ($bank->opsi_jawaban ?: ['A', 'B', 'C', 'D'])
                    : null,
                'placeholder' => $bank->placeholder,
                'help_text' => $this->composeChildHelpText((int) $bank->id, $type, false),
                'has_followup' => (bool) $bank->has_followup,
                'followup_label' => $bank->has_followup ? $bank->followup_label : null,
                'followup_input_type' => $bank->has_followup ? $bank->followup_input_type : null,
                'followup_required' => $bank->has_followup ? (bool) $bank->followup_required : false,
                'is_active' => true,
            ]);
            $createdIds[] = (int) $child->id;
        }

        $remainingPerType[$type] = max($remaining - $createCount, 0);
        $bank->update([
            'help_text' => $this->composeHelpText(
                $bank->help_text,
                [
                    'selected_types' => $meta['selected_types'],
                    'jumlah_soal_per_tipe' => $remainingPerType,
                    'total_soal' => array_sum($remainingPerType),
                ],
            ),
        ]);

        return [
            'created_count' => $createCount,
            'remaining' => $remainingPerType,
            'created_ids' => $createdIds,
        ];
    }

    /**
     * Delete angket pertanyaan.
     */
    public function delete(AngketPertanyaan $angketPertanyaan): void
    {
        $angketPertanyaan->delete();
    }

    private function composeHelpText(?string $helpText, array $meta): string
    {
        $base = $this->stripMeta($helpText);
        $encoded = json_encode($meta, JSON_UNESCAPED_UNICODE);
        $metaLine = self::BANK_META_MARKER.($encoded ?: '{}');

        return $base !== '' ? "{$base}\n\n{$metaLine}" : $metaLine;
    }

    private function stripMeta(?string $helpText): string
    {
        $raw = trim((string) $helpText);
        if ($raw === '') {
            return '';
        }

        $markerPos = strpos($raw, self::BANK_META_MARKER);
        if ($markerPos === false) {
            return $raw;
        }

        return trim(substr($raw, 0, $markerPos));
    }

    /**
     * @return array{selected_types: array<int, string>, jumlah_soal_per_tipe: array<string, int>, total_soal: int}
     */
    private function extractMeta(?string $helpText): array
    {
        $default = [
            'selected_types' => [],
            'jumlah_soal_per_tipe' => [],
            'total_soal' => 0,
        ];

        $raw = trim((string) $helpText);
        if ($raw === '') {
            return $default;
        }

        $markerPos = strpos($raw, self::BANK_META_MARKER);
        if ($markerPos === false) {
            return $default;
        }

        $json = trim(substr($raw, $markerPos + strlen(self::BANK_META_MARKER)));
        if ($json === '') {
            return $default;
        }

        $decoded = json_decode($json, true);
        if (! is_array($decoded)) {
            return $default;
        }

        $selectedTypes = array_values(array_filter(array_map(
            static fn ($item): string => trim((string) $item),
            is_array($decoded['selected_types'] ?? null) ? $decoded['selected_types'] : [],
        ), static fn ($item): bool => $item !== ''));

        $perType = [];
        foreach (($decoded['jumlah_soal_per_tipe'] ?? []) as $key => $value) {
            $typeKey = trim((string) $key);
            if ($typeKey === '') {
                continue;
            }
            $perType[$typeKey] = max((int) $value, 0);
        }

        $total = (int) ($decoded['total_soal'] ?? array_sum($perType));

        return [
            'selected_types' => $selectedTypes,
            'jumlah_soal_per_tipe' => $perType,
            'total_soal' => $total,
        ];
    }

    private function humanizeType(string $type): string
    {
        return match (trim($type)) {
            'radio' => 'Pilihan Ganda',
            'textarea' => 'Essay / Uraian',
            'text' => 'Isian Singkat',
            'checkbox' => 'Checklist / Multi Jawaban',
            'select' => 'Select',
            'boolean' => 'Boolean',
            default => ucfirst($type),
        };
    }

    private function composeChildHelpText(int $bankId, string $type, bool $filled): string
    {
        $encoded = json_encode([
            'bank_id' => $bankId,
            'type' => trim($type),
            'filled' => $filled,
        ], JSON_UNESCAPED_UNICODE);

        return self::BANK_CHILD_MARKER.($encoded ?: '{}');
    }

    /**
     * @return array{bank_id:int,type:string,filled:bool}|array{}
     */
    private function extractChildMeta(?string $helpText): array
    {
        $raw = trim((string) $helpText);
        if ($raw === '' || ! str_starts_with($raw, self::BANK_CHILD_MARKER)) {
            return [];
        }

        $json = trim(substr($raw, strlen(self::BANK_CHILD_MARKER)));
        $metaMarkerPos = strpos($json, self::BANK_META_MARKER);
        if ($metaMarkerPos !== false) {
            $json = trim(substr($json, 0, $metaMarkerPos));
        }
        if ($json === '') {
            return [];
        }

        $decoded = json_decode($json, true);
        if (! is_array($decoded)) {
            return [];
        }

        return [
            'bank_id' => (int) ($decoded['bank_id'] ?? 0),
            'type' => trim((string) ($decoded['type'] ?? '')),
            'filled' => array_key_exists('filled', $decoded)
                ? (bool) $decoded['filled']
                : false,
        ];
    }
}
