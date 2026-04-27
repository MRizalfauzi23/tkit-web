import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'angket_section_id', label: 'Section', type: 'number', required: true },
    { key: 'tipe_pertanyaan', label: 'Tipe Pertanyaan', type: 'text', required: true },
    { key: 'jumlah_soal', label: 'Jumlah Soal', type: 'number', required: true },
    { key: 'has_followup', label: 'Pakai Followup', type: 'boolean' },
    { key: 'is_required', label: 'Wajib Isi', type: 'boolean' },
];

const tableFields: FieldDef[] = [
    { key: 'section', label: 'Section', type: 'text' },
    { key: 'komposisi_soal', label: 'Komposisi Soal', type: 'text' },
    { key: 'has_followup', label: 'Pakai Followup', type: 'boolean' },
    { key: 'is_required', label: 'Wajib Isi', type: 'boolean' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function MasterDataAngketPertanyaans({ currentTeam }: Props) {
    const basePath = currentTeam ? `/${currentTeam.slug}` : '';

    return (
        <MasterDataIndex
            title="Angket Pertanyaan"
            description="Kelola bank pertanyaan untuk modul angket."
            endpoint="/api/v1/master/angket/pertanyaans"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={['kode', 'is_active']}
            extraHeaderActions={[
                {
                    label: 'Formulir',
                    href: `${basePath}/master/angket/forms`,
                    className: 'h-10 rounded-none border-0 bg-indigo-600 px-4 text-white hover:bg-indigo-700',
                },
                {
                    label: 'Section',
                    href: `${basePath}/master/angket/sections`,
                    className: 'h-10 rounded-none border-0 bg-violet-600 px-4 text-white hover:bg-violet-700',
                },
            ]}
            currentTeam={currentTeam}
        />
    );
}

MasterDataAngketPertanyaans.layout = MasterDataIndex.layout;
