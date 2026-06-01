package green.mool.ghost_chat.storage.dto;

import java.time.Instant;

public class PresignedUrlResponse {

    private String s3Key;
    private String url;
    private String method;
    private Instant expiresAt;

    public PresignedUrlResponse() {
    }

    public PresignedUrlResponse(String s3Key, String url, String method, Instant expiresAt) {
        this.s3Key = s3Key;
        this.url = url;
        this.method = method;
        this.expiresAt = expiresAt;
    }

    public String getS3Key() {
        return s3Key;
    }

    public void setS3Key(String s3Key) {
        this.s3Key = s3Key;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }
}
