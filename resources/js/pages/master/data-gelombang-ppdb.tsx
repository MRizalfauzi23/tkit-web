import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'tahun_ajaran_id', label: 'Tahun Ajaran', type: 'number', required: true },
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date', required: true },
    { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date', required: true },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

const tableFields: FieldDef[] = [
    { key: 'tahun_ajaran', label: 'Tahun Ajaran', type: 'text' },
    { key: 'kode', label: 'Kode', type: 'text' },
    { key: 'nama', label: 'Nama', type: 'text' },
    { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
    { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function MasterDataGelombangPpdb({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Gelombang PPDB"
            description="Kelola rentang waktu gelombang PPDB."
            endpoint="/api/v1/master/gelombang-ppdb"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

MasterDataGelombangPpdb.layout = MasterDataIndex.layout;
