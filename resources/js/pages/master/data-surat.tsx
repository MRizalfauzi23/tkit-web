import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'jenis', label: 'Jenis', type: 'text', required: true },
    { key: 'template_path', label: 'Template Path', type: 'text' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

export default function MasterDataSurat({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Surat"
            description="Kelola template surat dan dokumen keluaran sistem."
            endpoint="/api/v1/master/surat"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataSurat.layout = MasterDataIndex.layout;
