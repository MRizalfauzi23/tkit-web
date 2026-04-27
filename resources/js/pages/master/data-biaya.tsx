import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'tahun_ajaran_id', label: 'Tahun Ajaran', type: 'number', required: true },
    { key: 'kelas_id', label: 'Kelas', type: 'number' },
    { key: 'gelombang_ppdb_id', label: 'Gelombang PPDB', type: 'number' },
    { key: 'jenis_pembayaran_id', label: 'Jenis Pembayaran', type: 'number', required: true },
    { key: 'nominal', label: 'Nominal', type: 'number', required: true },
    { key: 'tanggal_mulai_berlaku', label: 'Mulai Berlaku', type: 'date' },
    { key: 'tanggal_selesai_berlaku', label: 'Selesai Berlaku', type: 'date' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

const tableFields: FieldDef[] = [
    { key: 'tahun_ajaran', label: 'Tahun Ajaran', type: 'text' },
    { key: 'gelombang_ppdb', label: 'Gelombang PPDB', type: 'text' },
    { key: 'jenis_pembayaran', label: 'Jenis Pembayaran', type: 'text' },
    { key: 'nominal', label: 'Nominal', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function MasterDataBiaya({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Biaya"
            description="Kelola konfigurasi biaya pendaftaran dan seleksi."
            endpoint="/api/v1/master/biaya"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={[
                'kelas_id',
                'tanggal_mulai_berlaku',
                'tanggal_selesai_berlaku',
                'is_active',
            ]}
            currentTeam={currentTeam}
        />
    );
}

MasterDataBiaya.layout = MasterDataIndex.layout;
