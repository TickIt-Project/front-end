// Single source of truth for the tabs each role sees and where it lands after sign-in.

export const Roles = {
    EMPLOYEE: 'EMPLOYEE',
    IT_MEMBER: 'IT_MEMBER',
    IT_HEAD: 'IT_HEAD',
};

const ROLE_HOME = {
    [Roles.EMPLOYEE]: '/issues/reported',
    [Roles.IT_MEMBER]: '/dashboard',
    [Roles.IT_HEAD]: '/dashboard',
};

const EMPLOYEE_ITEMS = [
    { key: 'report', route: '/report' },
    { key: 'myIssues', route: '/issues/reported' },
];

const IT_MEMBER_ITEMS = [
    { key: 'dashboard', route: '/dashboard' },
    { key: 'assignedIssues', route: '/issues/assigned' },
    { key: 'history', route: '/history' },
    { key: 'recurrentIssues', route: '/recurrent' },
];

const IT_HEAD_ITEMS = [
    ...IT_MEMBER_ITEMS,
    { key: 'companyUsers', route: '/company/users' },
    { key: 'manageCompany', route: '/manageCompany' },
];

const ROLE_ITEMS = {
    [Roles.EMPLOYEE]: EMPLOYEE_ITEMS,
    [Roles.IT_MEMBER]: IT_MEMBER_ITEMS,
    [Roles.IT_HEAD]: IT_HEAD_ITEMS,
};

export function getCurrentRole() {
    return localStorage.getItem('user_role');
}

export function getHomeRoute(role = getCurrentRole()) {
    return ROLE_HOME[role] ?? '/signIn';
}

/** Tabs for the role, labels already translated. Empty when nobody is signed in. */
export function getNavItems(t, role = getCurrentRole()) {
    return (ROLE_ITEMS[role] ?? []).map(item => ({ label: t(`nav.${item.key}`), route: item.route }));
}
