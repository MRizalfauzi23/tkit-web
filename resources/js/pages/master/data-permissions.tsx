import MasterDataIndex from './data-index';
import type {FieldDef} from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'header', label: 'Header', type: 'text' },
    { key: 'menu', label: 'Menu', type: 'text' },
    { key: 'submenu', label: 'Submenu', type: 'text' },
    { key: 'page_name', label: 'Page Name', type: 'text', required: true },
    { key: 'icon', label: 'Icon', type: 'text' },
    { key: 'slug', label: 'Slug', type: 'text', required: true },
    { key: 'url', label: 'URL', type: 'text' },
    { key: 'order_after_id', label: 'Order After', type: 'text' },
    { key: 'max', label: 'Max', type: 'number', required: true },
    { key: 'newtab', label: 'New Tab', type: 'boolean' },
    { key: 'sidebar', label: 'Sidebar', type: 'boolean' },
    { key: 'status', label: 'Status', type: 'boolean' },
    { key: 'description', label: 'Deskripsi', type: 'textarea' },
];

export default function MasterDataPermissions({ currentTeam }: Props) {
    const tableFields: FieldDef[] = fields.filter((field) => !['description'].includes(field.key));

    return (
        <MasterDataIndex
            title="Permissions"
            description="Kelola menu, page permission, dan aksi akses berbasis max bitmask."
            endpoint="/api/v1/master/permissions"
            fields={fields}
            tableFields={tableFields}
            currentTeam={currentTeam}
        />
    );
}

MasterDataPermissions.layout = MasterDataIndex.layout;
