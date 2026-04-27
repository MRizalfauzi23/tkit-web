import MasterDataIndex from './data-index';
import type { FieldDef } from './data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'title', label: 'Judul', type: 'text', required: true },
    { key: 'subtitle', label: 'Subjudul', type: 'text' },
    { key: 'point_1', label: 'Poin 1', type: 'text' },
    { key: 'point_2', label: 'Poin 2', type: 'text' },
    { key: 'point_3', label: 'Poin 3', type: 'text' },
    { key: 'image_url', label: 'URL Gambar', type: 'text' },
    { key: 'display_order', label: 'Urutan Tampil', type: 'number' },
    { key: 'is_active', label: 'Aktif', type: 'boolean' },
];

export default function WebsiteRegistrationInfoPage({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Informasi Pendaftaran"
            description="Kelola konten informasi pendaftaran pada landing page."
            endpoint="/api/v1/master/website-registration-infos"
            fields={fields}
            currentTeam={currentTeam}
        />
    );
}

WebsiteRegistrationInfoPage.layout = MasterDataIndex.layout;

