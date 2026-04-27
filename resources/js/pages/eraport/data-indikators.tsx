import MasterDataIndex from '../master/data-index';
import type { FieldDef } from '../master/data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'eraport_aspek_id', label: 'Aspek Perkembangan', type: 'number', required: true },
    { key: 'kelompok', label: 'Kelompok TK', type: 'text', required: true },
    { key: 'semester', label: 'Semester', type: 'number' },
    { key: 'kode', label: 'Kode Indikator', type: 'text', required: true, placeholder: 'Contoh: NAP-TKA-S1-01' },
    { key: 'indikator', label: 'Deskripsi Indikator', type: 'textarea', required: true, placeholder: 'Tulis indikator perkembangan yang dinilai' },
    { key: 'kategori', label: 'Kategori Laporan', type: 'text', placeholder: 'Contoh: Nilai Agama dan Budi Pekerti' },
    { key: 'sub_tahap', label: 'Sub Tahap', type: 'text', placeholder: 'Contoh: Mengenal doa harian' },
    { key: 'urutan', label: 'Urutan Form', type: 'number' },
    { key: 'urutan_cetak', label: 'Urutan Cetak', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Catatan (Opsional)', type: 'textarea', placeholder: 'Tambahkan catatan internal jika diperlukan' },
];

const tableFields: FieldDef[] = [
    { key: 'aspek', label: 'Aspek', type: 'text' },
    { key: 'kode', label: 'Kode', type: 'text' },
    { key: 'kelompok', label: 'Kelompok TK', type: 'text' },
    { key: 'semester', label: 'Semester', type: 'number' },
    { key: 'kategori', label: 'Kategori', type: 'text' },
    { key: 'sub_tahap', label: 'Sub Tahap', type: 'text' },
    { key: 'indikator', label: 'Deskripsi Indikator', type: 'text' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function EraportDataIndikators({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Indikator E-Raport"
            description="Kelola indikator capaian perkembangan per aspek, kelompok TK, dan semester."
            endpoint="/api/v1/eraport/indikators"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={['is_active']}
            extraHeaderActions={[
                {
                    label: 'Sync Default Indikator',
                    actionKey: 'eraport-sync-default-all',
                    className: 'h-10 rounded-lg border-0 bg-indigo-600 px-4 text-white hover:bg-indigo-700',
                },
                {
                    label: 'Reset Default',
                    actionKey: 'eraport-reset-default-all',
                    className: 'h-10 rounded-lg border-0 bg-rose-600 px-4 text-white hover:bg-rose-700',
                },
            ]}
            currentTeam={currentTeam}
        />
    );
}

EraportDataIndikators.layout = MasterDataIndex.layout;
