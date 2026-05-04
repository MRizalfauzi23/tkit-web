import MasterDataIndex from '@/pages/master/data-index';
import type { FieldDef } from '@/pages/master/data-index';

type Props = {
    currentTeam?: { slug: string } | null;
};

const fields: FieldDef[] = [
    { key: 'jenis_pendaftaran_id', label: 'Jenis Pendaftaran', type: 'number', required: true },
    { key: 'gelombang_ppdb_id', label: 'Gelombang PPDB', type: 'number', required: true },
    { key: 'kelas_id', label: 'Kelas Tujuan', type: 'number' },
    { key: 'jalur_pendaftaran', label: 'Jalur Pendaftaran', type: 'text' },
    { key: 'nama_lengkap', label: 'Nama Lengkap', type: 'text', required: true },
    { key: 'nik', label: 'NIK', type: 'text' },
    { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'text', required: true },
    { key: 'tempat_lahir', label: 'Tempat Lahir', type: 'text', required: true },
    { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date', required: true },
    { key: 'alamat', label: 'Alamat', type: 'textarea', required: true },
    { key: 'asal_sekolah_tipe', label: 'Asal Sekolah', type: 'text', required: true },
    { key: 'asal_sekolah_lainnya', label: 'Asal Sekolah Lainnya', type: 'text' },
    { key: 'nama_ayah', label: 'Nama Ayah', type: 'text', required: true },
    { key: 'pendidikan_ayah', label: 'Pendidikan Ayah', type: 'text' },
    { key: 'no_hp_ayah', label: 'No HP Ayah', type: 'text', required: true },
    { key: 'nama_ibu', label: 'Nama Ibu', type: 'text', required: true },
    { key: 'pendidikan_ibu', label: 'Pendidikan Ibu', type: 'text' },
    { key: 'no_hp_ibu', label: 'No HP Ibu', type: 'text', required: true },
    { key: 'status_seleksi', label: 'Status Seleksi', type: 'text' },
    { key: 'is_sdm_almultazam', label: 'SDM Almultazam', type: 'boolean' },
];

const tableFields: FieldDef[] = [
    { key: 'nomor_pendaftaran', label: 'No Pendaftaran', type: 'text' },
    { key: 'username', label: 'Username', type: 'text' },
    { key: 'password_plaintext', label: 'Password', type: 'text' },
    { key: 'nama_lengkap', label: 'Nama Lengkap', type: 'text' },
    { key: 'usia', label: 'Usia', type: 'text' },
    { key: 'jenis_pendaftaran', label: 'Jenis', type: 'text' },
    { key: 'gelombang_ppdb', label: 'Gelombang', type: 'text' },
    { key: 'kelas', label: 'Kelas', type: 'text' },
    { key: 'status_pembayaran', label: 'Status Pembayaran', type: 'text' },
    { key: 'status_seleksi', label: 'Status Seleksi', type: 'text' },
    { key: 'is_sdm_almultazam', label: 'SDM', type: 'boolean' },
];

export default function PrsDataPrs({ currentTeam }: Props) {
    return (
        <MasterDataIndex
            title="Data PRS"
            description="Kelola data pendaftar yang sudah melakukan pendaftaran."
            endpoint="/api/v1/master/pendaftars"
            fields={fields}
            tableFields={tableFields}
            enableDetailView
            detailPagePathBuilder={(id) =>
                currentTeam ? `/${currentTeam.slug}/prs/data-prs/${id}` : `/prs/data-prs/${id}`
            }
            currentTeam={currentTeam}
        />
    );
}

PrsDataPrs.layout = MasterDataIndex.layout;
