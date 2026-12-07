import axios, { type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
	baseURL: process.env.BASEURL,
	withCredentials: true,
	headers: {
		Accept: "application/json",
		"Content-Type": "application/json",
	},
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshRequest: Promise<string | null> | null = null;

async function refreshAccessToken() {
	if (!refreshRequest) {
		refreshRequest = api
			.post<{ success: boolean; accessToken?: string }>("/api/refresh")
			.then(({ data }) => {
				if (!data.success || !data.accessToken) {
					window.localStorage.removeItem("accessToken");
					return null;
				}
				window.localStorage.setItem("accessToken", data.accessToken);
				return data.accessToken;
			})
			.catch(() => {
				window.localStorage.removeItem("accessToken");
				return null;
			})
			.finally(() => {
				refreshRequest = null;
			});
	}

	return refreshRequest;
}

api.interceptors.request.use(
	(config) => {
		if (typeof window !== "undefined") {
			const token = window.localStorage.getItem("accessToken");
			if (token) config.headers.Authorization = `Bearer ${token}`;
		}

		return config;
	},
	(error) => Promise.reject(error),
);

api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const request = error.config as RetryConfig | undefined;
		const requestUrl = request?.url ?? "";
		if (
			error.response?.status !== 401 ||
			!request ||
			request._retry ||
			requestUrl.includes("/api/login") ||
			requestUrl.includes("/api/refresh") ||
			requestUrl.includes("/api/logout")
		) {
			return Promise.reject(error);
		}

		request._retry = true;
		const currentToken = window.localStorage.getItem("accessToken");
		if (
			currentToken &&
			request.headers.Authorization !== `Bearer ${currentToken}`
		) {
			request.headers.Authorization = `Bearer ${currentToken}`;
			return api(request);
		}

		const token = await refreshAccessToken();
		if (!token) return Promise.reject(error);

		request.headers.Authorization = `Bearer ${token}`;
		return api(request);
	},
);

export { api };
