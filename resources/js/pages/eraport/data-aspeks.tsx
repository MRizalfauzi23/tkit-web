import MasterDataIndex from '../master/data-index';
import type { FieldDef } from '../master/data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode Aspek', type: 'text', required: true, placeholder: 'Contoh: NAP' },
    { key: 'nama', label: 'Nama Aspek', type: 'text', required: true, placeholder: 'Contoh: Nilai Agama dan Budi Pekerti' },
    { key: 'render_mode', label: 'Format Tampilan Raport', type: 'text', required: true },
    { key: 'urutan', label: 'Urutan Tampil', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Catatan (Opsional)', type: 'textarea', placeholder: 'Tambahkan catatan internal jika diperlukan' },
];

const tableFields: FieldDef[] = [
    { key: 'kode', label: 'Kode Aspek', type: 'text' },
    { key: 'nama', label: 'Nama Aspek', type: 'text' },
    { key: 'render_mode', label: 'Format Raport', type: 'text' },
    { key: 'urutan', label: 'Urutan Tampil', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function EraportDataAspeks({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Aspek E-Raport"
            description="Kelola aspek perkembangan utama dan format tampilan raport (matriks/naratif) untuk TK/PAUD."
            endpoint="/api/v1/eraport/aspeks"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

EraportDataAspeks.layout = MasterDataIndex.layout;
