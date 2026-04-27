import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'prefix_kode', label: 'Prefix Kode', type: 'text', required: true },
    { key: 'padding_length', label: 'Panjang Padding', type: 'number', required: true },
    { key: 'padding_char', label: 'Karakter Padding', type: 'text', required: true },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

const tableFields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text' },
    { key: 'nama', label: 'Nama', type: 'text' },
    { key: 'prefix_kode', label: 'Prefix Kode', type: 'text' },
    { key: 'padding_length', label: 'Panjang Padding', type: 'number' },
    { key: 'padding_char', label: 'Karakter Padding', type: 'text' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
];

export default function MasterDataJenisPendaftaran({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Jenis Pendaftaran"
            description="Kelola komponen jenis pendaftaran PPDB."
            endpoint="/api/v1/master/jenis-pendaftaran"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

MasterDataJenisPendaftaran.layout = MasterDataIndex.layout;
