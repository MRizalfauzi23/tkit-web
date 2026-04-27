import MasterDataIndex from '../master/data-index';
import type { FieldDef } from '../master/data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'pendaftar_id', label: 'Siswa', type: 'number', required: true },
    { key: 'eraport_indikator_id', label: 'Indikator Perkembangan', type: 'number', required: true },
    { key: 'tanggal_observasi', label: 'Tanggal Observasi', type: 'date', required: true },
    { key: 'catatan', label: 'Catatan Observasi', type: 'textarea', required: true, placeholder: 'Tulis hasil pengamatan perilaku/capaian anak' },
    { key: 'bukti_url', label: 'Link Bukti (Opsional)', type: 'text', placeholder: 'Contoh: https://... (foto/video/dokumen)' },
];

const tableFields: FieldDef[] = [
    { key: 'pendaftar', label: 'Siswa', type: 'text' },
    { key: 'indikator', label: 'Indikator Perkembangan', type: 'text' },
    { key: 'tanggal_observasi', label: 'Tanggal', type: 'date' },
    { key: 'catatan', label: 'Catatan', type: 'text' },
    { key: 'bukti_url', label: 'Link Bukti', type: 'text' },
];

export default function EraportDataObservasis({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Observasi E-Raport"
            description="Kelola catatan observasi harian atau mingguan perkembangan siswa per indikator."
            endpoint="/api/v1/eraport/observasis"
            fields={fields}
            tableFields={tableFields}
            currentTeam={currentTeam}
        />
    );
}

EraportDataObservasis.layout = MasterDataIndex.layout;
