<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Team Navigation Visibility
    |--------------------------------------------------------------------------
    |
    | Keys below are consumed by AppSidebar. You can override per team slug and
    | role without touching frontend code.
    |
    | Available keys:
    | - dashboard
    | - master.ppdb.tahun_ajaran
    | - master.ppdb.kelas
    | - master.ppdb.rombel
    | - master.ppdb.jenis_pembayaran
    | - master.ppdb.jenis_pendaftaran
    | - master.ppdb.gelombang_ppdb
    | - master.ppdb.tahap
    | - master.ppdb.surat
    | - master.ppdb.biaya
    | - master.angket.forms
    | - master.angket.sections
    | - master.angket.pertanyaans
    | - master.eraport.aspeks
    | - master.eraport.indikators
    | - master.eraport.skala_capaians
    | - master.eraport.observasis
    | - master.eraport.raports
    | - master.website.setting
    | - master.website.informasi_pendaftaran
    | - master.website.testimoni
    | - master.website.sarana_prasarana
    | - master.website.galeri_sekolah
    | - prs.data_prs
    | - prs.data_siswa
    | - prs.angket.sudah_lengkap
    | - prs.angket.belum_lengkap
    | - prs.angket.sedang_diisi
    | - access.users
    | - access.roles
    | - access.permissions
    | - settings.data_sekolah
    | - settings.eraport
    | - settings.midtrans
    | - settings.fcm
    | - settings.profile
    | - settings.security
    | - settings.teams
    */
    'defaults' => [
        'owner' => ['*'],
        'admin' => [
            'dashboard',
            'master.ppdb.tahun_ajaran',
            'master.ppdb.kelas',
            'master.ppdb.rombel',
            'master.ppdb.jenis_pembayaran',
            'master.ppdb.jenis_pendaftaran',
            'master.ppdb.gelombang_ppdb',
            'master.ppdb.tahap',
            'master.ppdb.surat',
            'master.ppdb.biaya',
            'master.angket.forms',
            'master.angket.sections',
            'master.angket.pertanyaans',
            'master.eraport.aspeks',
            'master.eraport.indikators',
            'master.eraport.skala_capaians',
            'master.eraport.observasis',
            'master.eraport.raports',
            'master.website.setting',
            'master.website.informasi_pendaftaran',
            'master.website.testimoni',
            'master.website.sarana_prasarana',
            'master.website.galeri_sekolah',
            'prs.data_prs',
            'prs.data_siswa',
            'prs.angket.sudah_lengkap',
            'prs.angket.belum_lengkap',
            'prs.angket.sedang_diisi',
            'access.users',
            'access.roles',
            'access.permissions',
            'settings.data_sekolah',
            'settings.eraport',
            'settings.midtrans',
            'settings.fcm',
            'settings.profile',
            'settings.security',
            'settings.teams',
        ],
        'member' => [
            'dashboard',
            'settings.profile',
            'settings.security',
        ],
    ],

    'teams' => [
        'tkit' => [
            'owner' => ['*'],
            'admin' => [
                'dashboard',
                'master.ppdb.tahun_ajaran',
                'master.ppdb.kelas',
                'master.ppdb.rombel',
                'master.ppdb.jenis_pembayaran',
                'master.ppdb.jenis_pendaftaran',
                'master.ppdb.gelombang_ppdb',
                'master.ppdb.tahap',
                'master.ppdb.surat',
                'master.ppdb.biaya',
                'master.angket.forms',
                'master.angket.sections',
                'master.angket.pertanyaans',
                'master.eraport.aspeks',
                'master.eraport.indikators',
                'master.eraport.skala_capaians',
                'master.eraport.observasis',
                'master.eraport.raports',
                'master.website.setting',
                'master.website.informasi_pendaftaran',
                'master.website.testimoni',
                'master.website.sarana_prasarana',
                'master.website.galeri_sekolah',
                'prs.data_prs',
                'prs.data_siswa',
                'prs.angket.sudah_lengkap',
                'prs.angket.belum_lengkap',
                'prs.angket.sedang_diisi',
                'access.users',
                'access.roles',
                'access.permissions',
                'settings.data_sekolah',
                'settings.eraport',
                'settings.midtrans',
                'settings.fcm',
                'settings.profile',
                'settings.security',
                'settings.teams',
            ],
            'member' => [
                'dashboard',
                'settings.profile',
                'settings.security',
            ],
        ],

        'sdit' => [
            'owner' => ['*'],
            'admin' => [
                'dashboard',
                'master.ppdb.tahun_ajaran',
                'master.ppdb.kelas',
                'master.ppdb.rombel',
                'master.ppdb.jenis_pendaftaran',
                'master.ppdb.gelombang_ppdb',
                'master.ppdb.tahap',
                'master.website.setting',
                'master.website.informasi_pendaftaran',
                'master.website.testimoni',
                'master.website.sarana_prasarana',
                'master.website.galeri_sekolah',
                'prs.data_siswa',
                'settings.data_sekolah',
                'settings.profile',
                'settings.security',
                'settings.teams',
            ],
            'member' => [
                'dashboard',
                'settings.profile',
                'settings.security',
            ],
        ],
    ],
];
