import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
    { key: 'versi', label: 'Versi', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function MasterDataAngketForms({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Angket Forms"
            description="Kelola form utama untuk pengisian angket pendaftar."
            endpoint="/api/v1/master/angket/forms"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataAngketForms.layout = MasterDataIndex.layout;
