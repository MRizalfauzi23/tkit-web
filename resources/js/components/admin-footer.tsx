export function AdminFooter() {
    const year = new Date().getFullYear();
    const appName = (import.meta.env.VITE_APP_NAME || 'TKIT Al-Multazam').trim();

    return (
        <footer className="border-t border-slate-200/80 bg-white/90 px-6 py-4 text-xs text-slate-500 md:px-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p>&copy; {year} {appName}</p>
                <p>Sistem Admin PPDB</p>
            </div>
        </footer>
    );
}
