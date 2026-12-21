/**
 * @fileoverview Router configuration for the ACME Learning Center application
 * Defines all routes and navigation behavior for the application
 */

import {createRouter, createWebHistory} from "vue-router";
import {nextTick} from "vue";
import {hasSession} from "@/shared/services/http-common.js";
import {getCurrentRole, getHomeRoute} from "@/shared/navigation/role-navigation.js";


/**
 * @description Lazy-loaded component imports for route configuration
 * Using dynamic imports to enable code splitting and improve initial load performance
 */

// const HomeComponent = () => import('../public/pages/home.component.vue');
const SignInComponent = () => import("../public/pages/signin.component.vue");
const SignUpComponent = () => import("../public/pages/signup.component.vue");
const ReportComponent = () => import("../troubleshooting/pages/report-issue.component.vue");
const ProfileComponent = () => import("../users/pages/profile.component.vue");
const MyIssuesComponent = () => import("../statistics/pages/my-issues-employee.component.vue");
const HistoryComponent = () => import("../statistics/pages/history-it-page.component.vue");
const DashboardComponent = () => import("../troubleshooting/pages/dashboard-page.component.vue");
const ManageCompanyComponent = () => import("../company/pages/manage-company-page.component.vue");
const CompanyMembersComponent = () => import("../company/pages/company-members-page.component.vue");
const RecurrentPagesComponent = () => import("../statistics/pages/recurrent-issues-pages.vue");

/**
 * @type {import('vue-router').RouteRecordRaw[]}
 * @description Application route definitions.
 * Each route object contains:
 * - path: URL path for the route
 * - name: Unique identifier for the route
 * - component: Vue component to render
 * - meta: Additional metadata including page title
 */
const routes = [
    {   path: '/', redirect: () => getHomeRoute() },
    {   path: '/signIn', name: 'signIn',component: SignInComponent, meta: {title: 'SignIn'}},
    {   path: '/signUp', name: 'signUp',component: SignUpComponent, meta: {title: 'SignUp'}},
    {   path: '/report', name: 'Report Issue',component: ReportComponent, meta: {title: 'Report Issue'}},
    {   path: '/profile', name: 'Profile',component: ProfileComponent, meta: {title: 'Profile'}},
    {   path: '/issues/reported', name: 'My Reported Issues',component: MyIssuesComponent, meta: {title: 'My Reported Issues'}},
    {   path: '/history', name: 'Issue History',component: HistoryComponent, meta: {title: 'History of Issues'}},
    {   path: '/dashboard', name: 'Dashboard',component: DashboardComponent, meta: {title: 'Dashboard'}},
    {   path: '/manageCompany', name: 'Manage Company', component: ManageCompanyComponent, meta: {title: 'Manage Company', roles: ['IT_HEAD']}},
    {   path: '/company/users', name: 'Company Users', component: CompanyMembersComponent, meta: {title: 'Company Users', roles: ['IT_HEAD']}},
    {   path: '/issues/assigned', name: 'Assigned Issues', component: DashboardComponent, props: { assignedOnly: true }, meta: {title: 'Assigned Issues'}},
    {   path: '/reports', name: 'Reports',component: ReportComponent, meta: {title: 'reports'}},
  {   path: '/recurrent', name: 'recurrent', component: RecurrentPagesComponent, meta: {title: 'Recurrent Issues'}},
//    {   path: '/:pathMatch(.*)*',       name: 'not-found',  component: PageNotFoundComponent,       meta: {title: 'Page not found'}},
]

/**
 * @type {import('vue-router').Router}
 * @description Vue Router instance configured with HTML5 history mode
 */
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: routes,

});

/**
 * @description Global navigation guard that runs before each route change
 * Handles:
 * - Navigation logging
 * - Dynamic page title updates based on route metadata
 *
 * @param {import('vue-router').RouteLocationNormalized} to - Target route
 * @param {import('vue-router').RouteLocationNormalized} from - Current route
 * @param {import('vue-router').NavigationGuardNext} next - Function to resolve the navigation
 */

// Pages that work without signing in
const PUBLIC_ROUTES = ['signIn', 'signUp'];

router.beforeEach((to, from, next) => {
    // Set the page title
    let baseTitle = 'TickIT';
    document.title = `${baseTitle} | ${to.meta['title'] ?? ''}`;

    // No session: go to sign-in and come back here afterwards
    if (!PUBLIC_ROUTES.includes(to.name) && !hasSession()) {
        return next({ name: 'signIn', query: to.fullPath !== '/' ? { redirect: to.fullPath } : {} });
    }
    // Pages limited to some roles: send everyone else to their home
    if (to.meta.roles && !to.meta.roles.includes(getCurrentRole())) {
        return next(getHomeRoute());
    }
    next();
});

/**
 * View transitions between routes (Modern Web Guidance: same-document-transitions).
 * The browser snapshots the old page, the new route renders, then it cross-fades.
 * Browsers without the API, the first load and users who prefer reduced motion
 * just get the new page.
 */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let finishTransition = null;

router.beforeResolve((to, from) => {
    if (!document.startViewTransition || reducedMotion.matches || !from.matched.length) return;
    return new Promise((resolve) => {
        const transition = document.startViewTransition(
            () => new Promise((done) => {
                finishTransition = done;
                resolve();
            })
        );
        // The view transition moves no focus: send it to the new page so keyboard
        // and screen reader users are not left on a removed element.
        transition.finished.finally(focusMain);
    });
});

router.afterEach(async (to, from) => {
    if (finishTransition) {
        // Wait until Vue has rendered the new route before the "after" snapshot
        await nextTick();
        finishTransition();
        finishTransition = null;
    } else if (from.matched.length) {
        await nextTick();
        focusMain();
    }
});

function focusMain() {
    document.getElementById('main-content')?.focus({ preventScroll: true });
}

export default router;