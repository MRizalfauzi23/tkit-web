import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'name', label: 'Nama Role', type: 'text', required: true },
    { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'description', label: 'Deskripsi', type: 'textarea' },
    { key: 'permission_ids', label: 'Permissions', type: 'json' },
];

export default function MasterDataRoles({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Roles"
            description="Kelola role pengguna pada panel admin."
            endpoint="/api/v1/master/roles"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataRoles.layout = MasterDataIndex.layout;
