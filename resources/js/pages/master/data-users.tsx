import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'name', label: 'Nama', type: 'text', required: true },
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'text', required: true },
    { key: 'phone', label: 'No. HP', type: 'text' },
    { key: 'role', label: 'Role', type: 'text', required: true },
    { key: 'password', label: 'Password', type: 'text', placeholder: 'Isi jika ingin set/ganti password' },
    { key: 'is_active', label: 'Aktif', type: 'boolean' },
];

export default function MasterDataUsers({ currentTeam }: Props) {
    const tableFields: FieldDef[] = fields.filter((field) => field.key !== 'password');

    return (
        <MasterDataIndex
            title="Users"
            description="Kelola akun user pada panel admin."
            endpoint="/api/v1/master/users"
            fields={fields}
            tableFields={tableFields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataUsers.layout = MasterDataIndex.layout;
