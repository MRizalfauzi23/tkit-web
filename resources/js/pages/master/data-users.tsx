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
    { key: 'role_ids', label: 'Role', type: 'json', required: true },
    { key: 'team_ids', label: 'Teams', type: 'text' },
    { key: 'password', label: 'Password', type: 'text', placeholder: 'Isi jika ingin set/ganti password' },
    { key: 'is_active', label: 'Aktif', type: 'boolean' },
];

export default function MasterDataUsers({ currentTeam }: Props) {
    const tableFields: FieldDef[] = fields.filter((field) => !['password', 'team_ids'].includes(field.key));
    const hiddenFormFieldKeys = ['team_ids'];

    return (
        <MasterDataIndex
            title="Users"
            description="Kelola akun user pada panel admin."
            endpoint="/api/v1/master/users"
            fields={fields}
            tableFields={tableFields}
            hiddenFormFieldKeys={hiddenFormFieldKeys}
            currentTeam={currentTeam}
        />
    );
}

MasterDataUsers.layout = MasterDataIndex.layout;
