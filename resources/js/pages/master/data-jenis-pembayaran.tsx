import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama', type: 'text', required: true },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

export default function MasterDataJenisPembayaran({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Jenis Pembayaran"
            description="Kelola komponen jenis pembayaran PPDB."
            endpoint="/api/v1/master/jenis-pembayaran"
            fields={fields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

MasterDataJenisPembayaran.layout = MasterDataIndex.layout;
