import { Form, Head, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login(_: Props) {
    const page = usePage<{ schoolProfile?: { school_logo_url?: string | null; app_name?: string | null } }>();
    const schoolLogoUrl = page.props.schoolProfile?.school_logo_url || '/images/sdit.png';
    const appName = page.props.schoolProfile?.app_name?.trim() || 'TKIT Al-Multazam';

    return (
        <>
            <Head title="Login Admin" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="w-full"
            >
                {({ processing, errors }) => (
                    <div className="grid min-h-screen w-full lg:grid-cols-2">
                        <motion.section
                            initial={{ opacity: 0, x: -36 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            className="relative hidden overflow-hidden bg-white lg:block"
                        >
                            <img src="/images/am.jpeg" alt="Visual Login Admin" className="h-full w-full object-contain p-8 lg:p-12" />
                            <div className="absolute inset-0 bg-slate-900/35" />
                            <div className="absolute inset-x-0 bottom-0 p-10 text-white">
                                <p className="text-sm uppercase tracking-[0.2em] text-sky-200">Portal PPDB</p>
                                <h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight">Kelola proses penerimaan siswa dengan cepat dan terstruktur.</h2>
                            </div>
                        </motion.section>

                        <motion.section
                            initial={{ opacity: 0, x: 36 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.08, ease: 'easeOut' }}
                            className="flex min-h-screen items-center justify-center bg-white px-4 py-10 sm:px-6"
                        >
                            <div className="w-full max-w-md space-y-6">
                                <motion.div
                                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.45, delay: 0.22, ease: 'easeOut' }}
                                    className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-7"
                                >
                                    <div className="mb-6 text-center">
                                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center">
                                            <img src={schoolLogoUrl} alt={`Logo ${appName}`} className="h-20 w-20 object-contain" />
                                        </div>
                                        <h1 className="text-lg font-semibold text-slate-900">{appName}</h1>
                                        <p className="mt-1 text-sm text-slate-500">Masuk ke panel administrasi PPDB</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="username">Username</Label>
                                            <Input
                                                id="username"
                                                type="text"
                                                name="username"
                                                required
                                                autoFocus
                                                tabIndex={1}
                                                autoComplete="username"
                                                placeholder="Masukkan username admin"
                                                className="h-11"
                                            />
                                            <InputError message={errors.username} />
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center">
                                                <Label htmlFor="password">Password</Label>
                                                {/* {canResetPassword && (
                                                    <TextLink
                                                        href={request()}
                                                        className="ml-auto text-sm font-medium text-sky-700 hover:text-sky-800"
                                                        tabIndex={5}
                                                    >
                                                        Lupa password?
                                                    </TextLink>
                                                )} */}
                                            </div>
                                            <PasswordInput
                                                id="password"
                                                name="password"
                                                required
                                                tabIndex={2}
                                                autoComplete="current-password"
                                                placeholder="Masukkan password"
                                                className="h-11"
                                            />
                                            <InputError message={errors.password} />
                                        </div>

                                        <div className="flex items-center space-x-3">
                                            <Checkbox id="remember" name="remember" tabIndex={3} />
                                            <Label htmlFor="remember" className="font-normal text-slate-600">
                                                Ingat perangkat ini
                                            </Label>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="mt-2 h-11 w-full bg-[#00A65A] text-white hover:bg-sky-700"
                                            tabIndex={4}
                                            disabled={processing}
                                            data-test="login-button"
                                        >
                                            {processing && <Spinner />}
                                            Masuk
                                        </Button>
                                    </div>
                                </motion.div>

                                {/* {status && (
                                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-700">
                                        {status}
                                    </div>
                                )}

                                {canRegister && (
                                    <div className="text-center text-sm text-slate-600">
                                        Belum punya akun?{' '}
                                        <TextLink href={register()} tabIndex={5} className="font-medium text-sky-700 hover:text-sky-800">
                                            Daftar sekarang
                                        </TextLink>
                                    </div>
                                )} */}
                            </div>
                        </motion.section>
                    </div>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Portal Admin',
    description: 'Masuk menggunakan akun admin untuk mengelola sistem',
    variant: 'admin-login',
};
