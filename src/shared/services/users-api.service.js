import { http } from "@/shared/services/http-common.js";

const companyId = () => localStorage.getItem('company_id');

/** Backend user -> the small "person" shape the tables and chips use. */
export const toPerson = (u) => u ? { id: u.id, name: u.name, img_url: u.profileImageUrl ?? '' } : null;

const asPeople = (res) => ({ ...res, data: (res.data ?? []).map(toPerson) });

export class UsersService {

    getITMembersByCompanyId() {
        return http.get(`/users/${companyId()}/roles`, { params: { role: 'IT_MEMBER' } }).then(asPeople);
    }

    getEmployeesByCompanyId() {
        return http.get(`/users/${companyId()}/roles`, { params: { role: 'EMPLOYEE' } }).then(asPeople);
    }

    getCompanyUsers() {
        return http.get(`/users/${companyId()}/users`);
    }

    /** Map userId -> person, to show names and photos of reporters and assignees. */
    getCompanyPeopleById() {
        return this.getCompanyUsers().then(res =>
            new Map((res.data ?? []).map(u => [u.id, toPerson(u)])));
    }

    getUserById(id) {
        return http.get(`/users/${id}`);
    }

    getCurrentUser() {
        return http.get(`/users/${localStorage.getItem('user_id')}`);
    }

    getCompany(id = companyId()) {
        return http.get(`/companies/${id}`);
    }

    getCompanyRole(companyRoleId) {
        return http.get(`/company-roles/${companyRoleId}`);
    }

    // The backend has no endpoint to change name or email yet.
    updateUser() {
        return Promise.reject(Object.assign(new Error('not-supported'), { notSupported: true }));
    }

    updateProfileImage(userId, file) {
        const formData = new FormData();
        formData.append("image", file);
        return http.patch(`/users/${userId}/profile-image`, formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });
    }

    updatePassword({ userId, oldPassword, newPassword }) {
        return http.patch(`/users/${companyId()}/password`, { userId, oldPassword, newPassword });
    }
}
