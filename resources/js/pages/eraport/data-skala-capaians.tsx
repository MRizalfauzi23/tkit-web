import MasterDataIndex from '../master/data-index';
import type { FieldDef } from '../master/data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode Skala', type: 'text', required: true, placeholder: 'Contoh: BSB' },
    { key: 'nama', label: 'Nama Skala Capaian', type: 'text', required: true, placeholder: 'Contoh: Berkembang Sangat Baik' },
    { key: 'min_nilai', label: 'Nilai Minimum', type: 'number' },
    { key: 'max_nilai', label: 'Nilai Maksimum', type: 'number' },
    { key: 'urutan', label: 'Urutan Tampil', type: 'number' },
    { key: 'deskripsi', label: 'Deskripsi (Opsional)', type: 'textarea', placeholder: 'Deskripsi singkat makna skala ini' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

const tableFields: FieldDef[] = [
    { key: 'kode', label: 'Kode Skala', type: 'text' },
    { key: 'nama', label: 'Nama Skala', type: 'text' },
    { key: 'min_nilai', label: 'Min', type: 'number' },
    { key: 'max_nilai', label: 'Maks', type: 'number' },
    { key: 'urutan', label: 'Urutan', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function EraportDataSkalaCapaians({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Skala Capaian E-Raport"
            description="Kelola skala capaian perkembangan (BB/MB/BSH/BSB) dan rentang nilai minimum-maksimum."
            endpoint="/api/v1/eraport/skala-capaians"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

EraportDataSkalaCapaians.layout = MasterDataIndex.layout;
