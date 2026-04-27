export type TahunAjaranItem = {
    id: number;
    kode: string;
    nama: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_active: boolean;
    keterangan: string | null;
    created_at: string;
    updated_at: string;
};

type ApiEnvelope<T> = {
    success: boolean;
    message: string;
    data: T;
    meta: Record<string, unknown>;
};

type SaveTahunAjaranPayload = {
    kode: string;
    nama: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_active: boolean;
    keterangan: string | null;
};

export type ImportTahunAjaranRow = {
    id: number;
    kode: string;
    nama: string;
    mulai: string;
    akhir: string;
    status: 'Aktif' | 'Tidak Aktif';
};

type ImportTahunAjaranResponse = {
    created: number;
    updated: number;
    total: number;
};

const BASE_URL = '/api/v1/master/tahun-ajaran';

/**
 * Ambil nilai cookie berdasarkan nama.
 */
function getCookie(name: string): string | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));

    return cookie ? cookie.split('=')[1] ?? null : null;
}

/**
 * Kirim request ke endpoint Master Tahun Ajaran dengan format respons standar API.
 */
async function requestApi<T>(
    url: string,
    options: RequestInit = {},
): Promise<ApiEnvelope<T>> {
    const response = await fetch(url, {
        credentials: 'include',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': decodeURIComponent(getCookie('XSRF-TOKEN') ?? ''),
            ...options.headers,
        },
        ...options,
    });

    const payload = (await response.json()) as
        | ApiEnvelope<T>
        | { message?: string; errors?: Record<string, string[]> };

    if (!response.ok) {
        const message =
            payload && 'message' in payload && payload.message
                ? payload.message
                : 'Terjadi kesalahan saat memproses data.';

        throw new Error(message);
    }

    return payload as ApiEnvelope<T>;
}

/**
 * Ambil daftar data tahun ajaran dari API.
 */
export async function getTahunAjaran(
    perPage: number = 50,
    page: number = 1,
): Promise<ApiEnvelope<TahunAjaranItem[]>> {
    return requestApi<TahunAjaranItem[]>(
        `${BASE_URL}?per_page=${perPage}&page=${page}`,
    );
}

/**
 * Simpan data tahun ajaran baru ke API.
 */
export async function createTahunAjaran(
    payload: SaveTahunAjaranPayload,
): Promise<ApiEnvelope<TahunAjaranItem>> {
    return requestApi<TahunAjaranItem>(BASE_URL, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

/**
 * Perbarui data tahun ajaran berdasarkan id.
 */
export async function updateTahunAjaran(
    id: number,
    payload: SaveTahunAjaranPayload,
): Promise<ApiEnvelope<TahunAjaranItem>> {
    return requestApi<TahunAjaranItem>(`${BASE_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/**
 * Hapus data tahun ajaran berdasarkan id.
 */
export async function deleteTahunAjaran(
    id: number,
): Promise<ApiEnvelope<null>> {
    return requestApi<null>(`${BASE_URL}/${id}`, {
        method: 'DELETE',
    });
}

/**
 * Import data tahun ajaran dalam bentuk batch rows.
 */
export async function importTahunAjaran(
    rows: ImportTahunAjaranRow[],
): Promise<ApiEnvelope<ImportTahunAjaranResponse>> {
    return requestApi<ImportTahunAjaranResponse>(`${BASE_URL}/import`, {
        method: 'POST',
        body: JSON.stringify({ rows }),
    });
}
