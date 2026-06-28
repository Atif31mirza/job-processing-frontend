import { useRef, useCallback } from "react";
import { toast } from "sonner";
import { axiosInstance } from "./axiosInstance";
import { useAuthStore } from "./store";

interface ApiOptions {
    headers?: Record<string, string>;
    deduplicate?: boolean;
    signal?: AbortSignal;
}

type Params = Record<string, any>;

interface ActiveRequest {
    promise: Promise<any>;
    controller: AbortController;
}

export const API_HEADERS = {
    JSON: { "Content-Type": "application/json" },
    FORM_DATA: { "Content-Type": "multipart/form-data" },
};

const useApi = () => {
    const activeRequestsRef = useRef<Map<string, ActiveRequest>>(new Map());

    const logout = useCallback(async () => {
        await useAuthStore.getState().logout();
    }, []);

    const handleUserLogout = useCallback(async () => {
        await logout();
        toast.info("Your session expired, please login again");
    }, [logout]);

    const makeRequest = useCallback(
        async (
            method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
            endpoint: string,
            dataOrParams?: Params | any,
            options: ApiOptions = {}
        ) => {
            const { headers = API_HEADERS.JSON, deduplicate = true, signal } = options;
            const requestKey = `${method}:${endpoint}:${JSON.stringify(dataOrParams || {})}`;

            if (deduplicate && activeRequestsRef.current.has(requestKey)) {
                return activeRequestsRef.current.get(requestKey)!.promise;
            }

            const controller = new AbortController();
            const requestSignal = signal || controller.signal;

            const requestPromise = axiosInstance({
                method,
                url: endpoint,
                data: ["POST", "PUT", "PATCH"].includes(method) ? dataOrParams : undefined,
                params: ["GET", "DELETE"].includes(method) ? dataOrParams : undefined,
                headers,
                signal: requestSignal,
            })
                .then((response) => response?.data)
                .catch(async (error) => {
                    if ([440, 498, 430].includes(error?.response?.status)) {
                        await handleUserLogout();
                    }
                    throw error;
                })
                .finally(() => {
                    activeRequestsRef.current.delete(requestKey);
                });

            if (deduplicate) {
                activeRequestsRef.current.set(requestKey, {
                    promise: requestPromise,
                    controller,
                });
            }

            return requestPromise;
        },
        [handleUserLogout]
    );

    const get = useCallback(
        (endpoint: string, params?: Params, options?: ApiOptions) =>
            makeRequest("GET", endpoint, params, options),
        [makeRequest]
    );

    const post = useCallback(
        (endpoint: string, data: any, options?: ApiOptions) =>
            makeRequest("POST", endpoint, data, options),
        [makeRequest]
    );

    const put = useCallback(
        (endpoint: string, data: any, options?: ApiOptions) =>
            makeRequest("PUT", endpoint, data, options),
        [makeRequest]
    );

    const patch = useCallback(
        (endpoint: string, data: any, options?: ApiOptions) =>
            makeRequest("PATCH", endpoint, data, options),
        [makeRequest]
    );

    const deleteData = useCallback(
        (endpoint: string, options?: ApiOptions) =>
            makeRequest("DELETE", endpoint, undefined, options),
        [makeRequest]
    );

    const cancelAllRequests = useCallback(() => {
        activeRequestsRef.current.forEach(({ controller }) => {
            controller.abort();
        });
        activeRequestsRef.current.clear();
    }, []);

    return {
        get,
        post,
        put,
        patch,
        deleteData,
        cancelAllRequests,
        header1: API_HEADERS.JSON,
        header2: API_HEADERS.FORM_DATA,
    };
};

export default useApi;
