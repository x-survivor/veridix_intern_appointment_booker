import axios from "axios";

const api = axios.create({
	baseURL: process.env.BASEURL,
	headers: {
		Accept: "application/json",
		"Content-Type": "application/json",
	},
});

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
	(error) => Promise.reject(error),
);

export { api };
