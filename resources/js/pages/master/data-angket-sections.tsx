import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'angket_form_id', label: 'Form Angket', type: 'number', required: true },
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'urutan', label: 'Urutan', type: 'number', required: true },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

export default function MasterDataAngketSections({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Angket Sections"
            description="Kelola section/kelompok pertanyaan pada angket."
            endpoint="/api/v1/master/angket/sections"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataAngketSections.layout = MasterDataIndex.layout;
