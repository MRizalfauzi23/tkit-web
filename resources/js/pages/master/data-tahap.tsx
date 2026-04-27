import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'gelombang_ppdb_id', label: 'Gelombang PPDB', type: 'number', required: true },
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'urutan', label: 'Urutan', type: 'number', required: true },
    { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
    { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

const tableFields: FieldDef[] = [
    { key: 'gelombang_ppdb', label: 'Gelombang PPDB', type: 'text' },
    { key: 'kode', label: 'Kode', type: 'text' },
    { key: 'nama', label: 'Nama', type: 'text' },
    { key: 'urutan', label: 'Urutan', type: 'number' },
    { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
    { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function MasterDataTahap({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Tahap"
            description="Kelola tahapan proses pada tiap gelombang PPDB."
            endpoint="/api/v1/master/tahap"
            fields={fields}
            tableFields={tableFields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataTahap.layout = MasterDataIndex.layout;
