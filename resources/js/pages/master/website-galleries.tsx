import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'image_url', label: 'Upload Gambar', type: 'file', required: true },
    { key: 'alt_text', label: 'Teks Alt', type: 'text' },
    { key: 'display_order', label: 'Urutan Tampil', type: 'number' },
    { key: 'is_active', label: 'Aktif', type: 'boolean' },
];

export default function WebsiteGalleriesPage({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Galeri Sekolah Website"
            description="Kelola galeri sekolah pada landing page."
            endpoint="/api/v1/master/website-galleries"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

WebsiteGalleriesPage.layout = MasterDataIndex.layout;
