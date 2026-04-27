import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'urutan', label: 'Urutan', type: 'number' },
    { key: 'kuota_pindahan', label: 'Kuota Pindahan', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

export default function MasterDataKelas({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Kelas"
            description="Kelola daftar kelas tujuan pendaftaran."
            endpoint="/api/v1/master/kelas"
            fields={fields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

MasterDataKelas.layout = MasterDataIndex.layout;
