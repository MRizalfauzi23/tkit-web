import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'title', label: 'Judul', type: 'text', required: true },
    { key: 'description', label: 'Deskripsi', type: 'textarea' },
    { key: 'image_url', label: 'Upload Gambar', type: 'file' },
    { key: 'detail_url', label: 'URL Detail', type: 'text' },
    { key: 'display_order', label: 'Urutan Tampil', type: 'number' },
    { key: 'is_active', label: 'Aktif', type: 'boolean' },
];

export default function WebsiteFacilitiesPage({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Sarana Prasarana Website"
            description="Kelola konten sarana prasarana pada landing page."
            endpoint="/api/v1/master/website-facilities"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

WebsiteFacilitiesPage.layout = MasterDataIndex.layout;
