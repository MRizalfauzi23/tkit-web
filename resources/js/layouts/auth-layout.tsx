import AuthLayoutTemplate from '@/layouts/auth/auth-simple-layout';

export default function AuthLayout({
    title = '',
    description = '',
    variant = 'default',
    children,
}: {
    title?: string;
    description?: string;
    variant?: 'default' | 'admin-login';
    children: React.ReactNode;
}) {
    if (variant === 'admin-login') {
        return <div className="min-h-svh w-full">{children}</div>;
    }

    return (
        <AuthLayoutTemplate title={title} description={description}>
            {children}
        </AuthLayoutTemplate>
    );
}
