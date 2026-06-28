import { AxiosError } from "axios";
import { toast } from "sonner";

export const handleError = (err: AxiosError<any> | Error | any) => {
  let error = "An unexpected error occurred";

  if ('response' in err && err.response) {
    // Backend shape: { error: { code, message, details? } }
    const backendError = err.response.data?.error;
    const message = backendError?.message || err.response.data?.message || "No message provided";

    switch (err.response.status) {
      case 400:
        error = message;
        break;
      case 401:
        error = message;
        break;
      case 402:
        error = "Payment Required: " + message;
        break;
      case 403:
        error = message;
        break;
      case 404:
        error = "Not Found: " + message;
        break;
      case 409:
        error = message;
        break;
      case 422: {
        // Show first field-level validation error if details are present
        const details = backendError?.details as Record<string, string[]> | undefined;
        if (details) {
          const firstField = Object.values(details)[0];
          error = Array.isArray(firstField) ? firstField[0] : message;
        } else {
          error = message;
        }
        break;
      }
      case 429:
        error = "Too many attempts. Please try again later.";
        break;
      case 500:
        error = "Please try again later";
        break;
      case 501:
        error = "Not Implemented: " + message;
        break;
      case 502:
        error = "Bad Gateway: " + message;
        break;
      case 503:
        error = "Service Unavailable: Please try again later";
        break;
      case 504:
        error = "Gateway Timeout: Please try again later";
        break;
      default:
        error = "Error: " + message;
    }
  } else if (err.message) {
    error = err.message;
  }

  toast.error(error);
};
