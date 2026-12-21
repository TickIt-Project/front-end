import { http } from "@/shared/services/http-common.js";
import { UsersService } from "@/shared/services/users-api.service.js";

// The backend uses uppercase enums (OPEN, HIGH...). The UI uses lowercase keys.
const toBackendEnum = (value) => (value ?? '').toString().toUpperCase();

const STATUS_VALUES = ['open', 'in_progress', 'on_hold', 'closed', 'cancelled'];
const SEVERITY_VALUES = ['critical', 'high', 'medium', 'low'];

const companyId = () => localStorage.getItem('company_id');

/**
 * Backend issue -> the shape the UI and IssueReportAssembler expect:
 * names and photos instead of ids, lowercase enums, `screen` and `submittedAt`.
 */
function toUiIssue(raw, people) {
    return {
        id: raw.id,
        companyId: raw.companyId,
        title: raw.title,
        description: raw.description,
        screen: raw.screenLocationName ?? '',
        url: raw.issueScreenUrl ?? '',
        companyRole: raw.companyRoleName ?? '',
        severity: raw.severity?.toLowerCase(),
        img_url: raw.imgUrl ?? null,
        status: raw.status?.toLowerCase(),
        reporter: people.get(raw.reporterId) ?? null,
        assignee: raw.assigneeId ? (people.get(raw.assigneeId) ?? null) : null,
        resolvedAt: raw.resolvedAt,
        submittedAt: raw.createdAt,
        ticketOption: raw.ticketOption,
        reporterId: raw.reporterId,
        assigneeId: raw.assigneeId,
    };
}

export class IssueReportService {

    constructor() {
        this.usersService = new UsersService();
    }

    /** Issues of the company, with people resolved. `params` = backend filters (reporterId, assigneeId...). */
    async getIssuesByCompanyId(params = {}) {
        const [issuesRes, people] = await Promise.all([
            http.get(`/issue-reports/${companyId()}/filter`, { params }),
            this.usersService.getCompanyPeopleById().catch(() => new Map()),
        ]);
        return { ...issuesRes, data: (issuesRes.data ?? []).map(raw => toUiIssue(raw, people)) };
    }

    getIssuesReportedBy(reporterId = localStorage.getItem('user_id')) {
        return this.getIssuesByCompanyId({ reporterId });
    }

    getIssuesAssignedTo(assigneeId = localStorage.getItem('user_id')) {
        return this.getIssuesByCompanyId({ assigneeId });
    }

    // The backend has no endpoint for these lists, they are fixed enums.
    getStatusOptions() {
        return Promise.resolve({ data: [...STATUS_VALUES] });
    }

    getSeverityOptions() {
        return Promise.resolve({ data: [...SEVERITY_VALUES] });
    }

    getCompanyRoles() {
        return http.get(`/company-roles/${companyId()}/company-roles`);
    }

    getScreenLocations() {
        return http.get(`/screen-locations/${companyId()}/screen-locations`);
    }

    getScreenLocationNames() {
        return this.getScreenLocations().then(res => ({ ...res, data: (res.data ?? []).map(l => l.name) }));
    }

    /** Screen location of the company that matches a name or url segment, or null. */
    getScreenLocationByName(value) {
        const target = (value ?? '').toLowerCase();
        return this.getScreenLocations().then(res => {
            const location = (res.data ?? []).find(loc =>
                loc.name?.toLowerCase() === target ||
                loc.url?.toLowerCase().replace(/^\/+/, '') === target
            );
            return location ? { id: location.id, name: location.name } : null;
        });
    }

    /**
     * @param {Object} issueReport  { title, description, severity, issueScreenUrl, screenLocationId? }
     * @param {File|null} image     optional image file
     */
    createIssueReport(issueReport, image = null) {
        const payload = {
            companyId: companyId(),
            reporterId: localStorage.getItem('user_id'),
            ...issueReport,
            severity: toBackendEnum(issueReport.severity),
        };
        const fd = new FormData();
        fd.append('issueReport', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
        if (image) fd.append('image', image);
        return http.post('/issue-reports/issue-report', fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }

    updateIssueStatus(issueId, status) {
        return http.patch(`/issue-reports/${issueId}/status`, { status: toBackendEnum(status) });
    }

    assignIssue(issueId, assigneeId) {
        return http.patch(`/issue-reports/${issueId}/assignee`, { assigneeId });
    }

    /** Assign the issue to the signed-in user and move it to "in progress". */
    async takeIssue(issueId, userId = localStorage.getItem('user_id')) {
        await this.assignIssue(issueId, userId);
        await this.updateIssueStatus(issueId, 'in_progress');
    }
}
