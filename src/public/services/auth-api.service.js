import { http } from "@/shared/services/http-common.js";

export class AuthService {

    signUp(formData) {
        return http.post("authentication/sign-up", formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }

    /** @returns {Promise} { companyId, userId, username, email, token } */
    signIn({ email, password }) {
        return http.post("authentication/sign-in", { email, password });
    }
}
