import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'name', label: 'Nama', type: 'text', required: true },
    { key: 'role', label: 'Peran', type: 'text' },
    { key: 'quote', label: 'Testimoni', type: 'textarea', required: true },
    { key: 'image_url', label: 'Upload Foto', type: 'file' },
    { key: 'display_order', label: 'Urutan Tampil', type: 'number' },
    { key: 'is_active', label: 'Aktif', type: 'boolean' },
];

export default function WebsiteTestimonialsPage({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Testimoni Website"
            description="Kelola testimoni orang tua pada landing page."
            endpoint="/api/v1/master/website-testimonials"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

WebsiteTestimonialsPage.layout = MasterDataIndex.layout;
