import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'kode', label: 'Kode', type: 'text', required: true },
    { key: 'nama', label: 'Nama Rombel', type: 'text', required: true },
    { key: 'kelas_id', label: 'Kelas', type: 'number' },
    { key: 'urutan', label: 'Urutan', type: 'number' },
    { key: 'is_active', label: 'Status Aktif', type: 'boolean' },
    { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
];

export default function MasterDataRombel({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Rombel"
            description="Kelola rombongan belajar seperti Abi Thalib, Fatimah Azzahra, dan lainnya."
            endpoint="/api/v1/master/rombels"
            fields={fields}
            hiddenFormFieldKeys={['is_active']}
            currentTeam={currentTeam}
        />
    );
}

MasterDataRombel.layout = MasterDataIndex.layout;

