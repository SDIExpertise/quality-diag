package fr.qualitydiag.api.common.dto;

public record ApiResponse<T>(
        boolean success,
        T data,
        String message,
        Object errors
) {
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null, null);
    }

    public static <T> ApiResponse<T> ok(T data, String message) {
        return new ApiResponse<>(true, data, message, null);
    }

    public static ApiResponse<?> error(String message) {
        return new ApiResponse<>(false, null, message, null);
    }

    public static ApiResponse<?> error(String message, Object errors) {
        return new ApiResponse<>(false, null, message, errors);
    }
}
