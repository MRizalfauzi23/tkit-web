import { Form, Head, router } from '@inertiajs/react';
import { ChevronDown, Mail, UserPlus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import CancelInvitationModal from '@/components/cancel-invitation-modal';
import DeleteTeamModal from '@/components/delete-team-modal';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import InviteMemberModal from '@/components/invite-member-modal';
import RemoveMemberModal from '@/components/remove-member-modal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useInitials } from '@/hooks/use-initials';
import { edit, index, update } from '@/routes/teams';
import { update as updateMember } from '@/routes/teams/members';
import type {
    RoleOption,
    Team,
    TeamInvitation,
    TeamMember,
    TeamRole,
    TeamPermissions,
} from '@/types';

type MenuCatalogGroup = {
    group: string;
    items: Array<{ key: string; label: string }>;
};

type TeamNavigationPayload = {
    source: 'team' | 'config';
    roles: Record<TeamRole, string[]>;
};

type Props = {
    team: Team;
    members: TeamMember[];
    invitations: TeamInvitation[];
    permissions: TeamPermissions;
    availableRoles: RoleOption[];
    menuCatalog: MenuCatalogGroup[];
    teamNavigation: TeamNavigationPayload;
};

export default function TeamEdit({
    team,
    members,
    invitations,
    permissions,
    availableRoles,
    menuCatalog,
    teamNavigation,
}: Props) {
    const getInitials = useInitials();
    const roleOptions: Array<{ value: TeamRole; label: string }> = [
        { value: 'owner', label: 'Owner' },
        { value: 'admin', label: 'Admin' },
        { value: 'member', label: 'Member' },
    ];
    const allMenuKeys = useMemo(
        () => menuCatalog.flatMap((group) => group.items.map((item) => item.key)),
        [menuCatalog],
    );
    const [roleMenus, setRoleMenus] = useState<Record<TeamRole, string[]>>(
        teamNavigation.roles,
    );
    const [isSavingNavigation, setIsSavingNavigation] = useState(false);

    const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [removeMemberDialogOpen, setRemoveMemberDialogOpen] = useState(false);
    const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(
        null,
    );
    const [cancelInvitationDialogOpen, setCancelInvitationDialogOpen] =
        useState(false);
    const [invitationToCancel, setInvitationToCancel] =
        useState<TeamInvitation | null>(null);

    const pageTitle = useMemo(
        () =>
            permissions.canUpdateTeam
                ? `Edit ${team.name}`
                : `View ${team.name}`,
        [permissions.canUpdateTeam, team.name],
    );

    const updateMemberRole = (member: TeamMember, newRole: string) => {
        router.visit(updateMember([team.slug, member.id]), {
            data: { role: newRole },
            preserveScroll: true,
        });
    };

    const confirmRemoveMember = (member: TeamMember) => {
        setMemberToRemove(member);
        setRemoveMemberDialogOpen(true);
    };

    const confirmCancelInvitation = (invitation: TeamInvitation) => {
        setInvitationToCancel(invitation);
        setCancelInvitationDialogOpen(true);
    };

    const hasFullAccess = (role: TeamRole): boolean =>
        roleMenus[role]?.includes('*') ?? false;

    const isChecked = (role: TeamRole, key: string): boolean => {
        if (hasFullAccess(role)) {
            return true;
        }

        return roleMenus[role]?.includes(key) ?? false;
    };

    const toggleFullAccess = (role: TeamRole, checked: boolean) => {
        setRoleMenus((prev) => ({
            ...prev,
            [role]: checked ? ['*'] : [],
        }));
    };

    const toggleRoleMenu = (role: TeamRole, key: string, checked: boolean) => {
        setRoleMenus((prev) => {
            const current = prev[role] ?? [];

            if (current.includes('*')) {
                return prev;
            }

            if (checked) {
                return {
                    ...prev,
                    [role]: [...new Set([...current, key])],
                };
            }

            return {
                ...prev,
                [role]: current.filter((item) => item !== key),
            };
        });
    };

    const toggleSelectAllForRole = (role: TeamRole, checked: boolean) => {
        setRoleMenus((prev) => ({
            ...prev,
            [role]: checked ? allMenuKeys : [],
        }));
    };

    const saveNavigation = () => {
        setIsSavingNavigation(true);

        router.visit(`/settings/teams/${team.slug}/navigation`, {
            method: 'patch',
            data: { roles: roleMenus },
            preserveScroll: true,
            onFinish: () => setIsSavingNavigation(false),
        });
    };

    return (
        <>
            <Head title={pageTitle} />

            <h1 className="sr-only">{pageTitle}</h1>

            <div className="flex flex-col space-y-10">
                <div className="space-y-6">
                    {permissions.canUpdateTeam ? (
                        <>
                            <Heading
                                variant="small"
                                title="Team settings"
                                description="Update your team name and settings"
                            />

                            <Form
                                {...update.form(team.slug)}
                                className="max-w-2xl space-y-6"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">
                                                Team name
                                            </Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                data-test="team-name-input"
                                                defaultValue={team.name}
                                                required
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="domain">
                                                Domain / Subdomain
                                            </Label>
                                            <Input
                                                id="domain"
                                                name="domain"
                                                data-test="team-domain-input"
                                                defaultValue={team.domain ?? ''}
                                                placeholder="contoh: sdit.tkit-web.test"
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Kosongkan jika tidak dipakai. Format: host tanpa
                                                protocol (tanpa http/https).
                                            </p>
                                            <InputError message={errors.domain} />
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <Button
                                                type="submit"
                                                data-test="team-save-button"
                                                disabled={processing}
                                            >
                                                Save
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </>
                    ) : (
                        <>
                            <Heading variant="small" title={team.name} />
                        </>
                    )}
                </div>

                {permissions.canUpdateTeam ? (
                    <div className="space-y-6">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <Heading
                                variant="small"
                                title="Team menu access"
                                description="Atur menu berdasarkan role untuk team ini."
                            />
                            <div className="text-xs text-muted-foreground">
                                Sumber saat ini:{' '}
                                <span className="font-medium text-foreground">
                                    {teamNavigation.source === 'team'
                                        ? 'Pengaturan Team'
                                        : 'Default Config'}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-6 rounded-xl border bg-card p-4 sm:p-5">
                            {menuCatalog.map((group) => (
                                <div
                                    key={group.group}
                                    className="space-y-3 rounded-lg border bg-background p-3 sm:p-4"
                                >
                                    <p className="text-sm font-semibold">
                                        {group.group}
                                    </p>
                                    <div className="overflow-x-auto">
                                        <div className="min-w-[640px] space-y-2">
                                            <div className="hidden rounded-md bg-muted/60 px-3 py-2 text-xs font-medium text-muted-foreground md:grid md:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(90px,110px))]">
                                                <span>Menu</span>
                                                {roleOptions.map((role) => (
                                                    <span
                                                        key={`${group.group}-header-${role.value}`}
                                                        className="text-center"
                                                    >
                                                        {role.label}
                                                    </span>
                                                ))}
                                            </div>
                                            {group.items.map((item) => (
                                                <div
                                                    key={item.key}
                                                    className="grid gap-3 rounded-md border px-3 py-3 md:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(90px,110px))] md:items-center"
                                                >
                                                    <div>
                                                        <p className="text-sm font-medium">
                                                            {item.label}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {item.key}
                                                        </p>
                                                    </div>
                                                    {roleOptions.map((role) => (
                                                        <label
                                                            key={`${item.key}-${role.value}`}
                                                            className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-2 py-1.5 text-sm md:justify-center md:bg-transparent md:px-0 md:py-0"
                                                        >
                                                            <span className="text-xs text-muted-foreground md:hidden">
                                                                {role.label}
                                                            </span>
                                                            <Checkbox
                                                                checked={isChecked(
                                                                    role.value,
                                                                    item.key,
                                                                )}
                                                                disabled={hasFullAccess(
                                                                    role.value,
                                                                )}
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    toggleRoleMenu(
                                                                        role.value,
                                                                        item.key,
                                                                        Boolean(
                                                                            checked,
                                                                        ),
                                                                    )
                                                                }
                                                            />
                                                        </label>
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="grid gap-3 rounded-lg border bg-background p-3 md:grid-cols-3">
                                {roleOptions.map((role) => {
                                    const selectedCount = hasFullAccess(
                                        role.value,
                                    )
                                        ? allMenuKeys.length
                                        : (roleMenus[role.value] ?? []).length;
                                    const allSelected =
                                        !hasFullAccess(role.value) &&
                                        selectedCount === allMenuKeys.length &&
                                        allMenuKeys.length > 0;

                                    return (
                                        <div
                                            key={`role-tools-${role.value}`}
                                            className="space-y-2"
                                        >
                                            <p className="text-sm font-semibold">
                                                {role.label}
                                            </p>
                                            <label className="flex items-center gap-2 text-sm">
                                                <Checkbox
                                                    checked={hasFullAccess(
                                                        role.value,
                                                    )}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        toggleFullAccess(
                                                            role.value,
                                                            Boolean(checked),
                                                        )
                                                    }
                                                />
                                                <span>Full access (*)</span>
                                            </label>
                                            <label className="flex items-center gap-2 text-sm">
                                                <Checkbox
                                                    checked={allSelected}
                                                    disabled={hasFullAccess(
                                                        role.value,
                                                    )}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        toggleSelectAllForRole(
                                                            role.value,
                                                            Boolean(checked),
                                                        )
                                                    }
                                                />
                                                <span>Pilih semua menu</span>
                                            </label>
                                            <p className="text-xs text-muted-foreground">
                                                Terpilih {selectedCount} menu
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex items-center justify-end">
                                <Button
                                    type="button"
                                    onClick={saveNavigation}
                                    disabled={isSavingNavigation}
                                >
                                    {isSavingNavigation
                                        ? 'Menyimpan...'
                                        : 'Simpan Menu Team'}
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : null}

                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <Heading
                            variant="small"
                            title="Team members"
                            description={
                                permissions.canCreateInvitation
                                    ? 'Manage who belongs to this team'
                                    : ''
                            }
                        />

                        {permissions.canCreateInvitation ? (
                            <Button
                                data-test="invite-member-button"
                                onClick={() => setInviteDialogOpen(true)}
                            >
                                <UserPlus /> Invite member
                            </Button>
                        ) : null}
                    </div>

                    <div className="space-y-3">
                        {members.map((member) => (
                            <div
                                key={member.id}
                                data-test="member-row"
                                className="flex items-center justify-between rounded-lg border p-4"
                            >
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-10 w-10">
                                        {member.avatar ? (
                                            <AvatarImage
                                                src={member.avatar}
                                                alt={member.name}
                                            />
                                        ) : null}
                                        <AvatarFallback>
                                            {getInitials(member.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-medium">
                                            {member.name}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {member.email}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {member.role !== 'owner' &&
                                    permissions.canUpdateMember ? (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    data-test="member-role-trigger"
                                                >
                                                    {member.role_label}
                                                    <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                {availableRoles.map((role) => (
                                                    <DropdownMenuItem
                                                        key={role.value}
                                                        data-test="member-role-option"
                                                        onSelect={() =>
                                                            updateMemberRole(
                                                                member,
                                                                role.value,
                                                            )
                                                        }
                                                    >
                                                        {role.label}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    ) : (
                                        <Badge variant="secondary">
                                            {member.role_label}
                                        </Badge>
                                    )}

                                    {member.role !== 'owner' &&
                                    permissions.canRemoveMember ? (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        data-test="member-remove-button"
                                                        onClick={() =>
                                                            confirmRemoveMember(
                                                                member,
                                                            )
                                                        }
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Remove member</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {invitations.length > 0 ? (
                    <div className="space-y-6">
                        <Heading
                            variant="small"
                            title="Pending invitations"
                            description="Invitations that haven't been accepted yet"
                        />

                        <div className="space-y-3">
                            {invitations.map((invitation) => (
                                <div
                                    key={invitation.code}
                                    data-test="invitation-row"
                                    className="flex items-center justify-between rounded-lg border p-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                                            <Mail className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <div className="font-medium">
                                                {invitation.email}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {invitation.role_label}
                                            </div>
                                        </div>
                                    </div>

                                    {permissions.canCancelInvitation ? (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        data-test="invitation-cancel-button"
                                                        onClick={() =>
                                                            confirmCancelInvitation(
                                                                invitation,
                                                            )
                                                        }
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Cancel invitation</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                {permissions.canDeleteTeam && !team.isPersonal ? (
                    <div className="space-y-6">
                        <Heading
                            variant="small"
                            title="Delete team"
                            description="Permanently delete your team"
                        />
                        <div className="space-y-4 rounded-lg border border-red-100 bg-red-50 p-4 dark:border-red-200/10 dark:bg-red-700/10">
                            <div className="relative space-y-0.5 text-red-600 dark:text-red-100">
                                <p className="font-medium">Warning</p>
                                <p className="text-sm">
                                    Please proceed with caution, this cannot be
                                    undone.
                                </p>
                            </div>
                            <Button
                                variant="destructive"
                                data-test="delete-team-button"
                                onClick={() => setDeleteDialogOpen(true)}
                            >
                                Delete team
                            </Button>
                        </div>
                    </div>
                ) : null}
            </div>

            {permissions.canCreateInvitation ? (
                <InviteMemberModal
                    team={team}
                    availableRoles={availableRoles}
                    open={inviteDialogOpen}
                    onOpenChange={setInviteDialogOpen}
                />
            ) : null}

            <RemoveMemberModal
                team={team}
                member={memberToRemove}
                open={removeMemberDialogOpen}
                onOpenChange={setRemoveMemberDialogOpen}
            />

            <CancelInvitationModal
                team={team}
                invitation={invitationToCancel}
                open={cancelInvitationDialogOpen}
                onOpenChange={setCancelInvitationDialogOpen}
            />

            {permissions.canDeleteTeam && !team.isPersonal ? (
                <DeleteTeamModal
                    team={team}
                    open={deleteDialogOpen}
                    onOpenChange={setDeleteDialogOpen}
                />
            ) : null}
        </>
    );
}

TeamEdit.layout = (props: { team: { name: string; slug: string } }) => ({
    breadcrumbs: [
        {
            title: 'Teams',
            href: index(),
        },
        {
            title: props.team.name,
            href: edit(props.team.slug),
        },
    ],
});
