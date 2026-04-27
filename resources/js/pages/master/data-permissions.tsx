import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'name', label: 'Nama Permission', type: 'text', required: true },
    { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'description', label: 'Deskripsi', type: 'textarea' },
];

export default function MasterDataPermissions({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Permissions"
            description="Kelola izin akses untuk setiap role admin."
            endpoint="/api/v1/master/permissions"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataPermissions.layout = MasterDataIndex.layout;
