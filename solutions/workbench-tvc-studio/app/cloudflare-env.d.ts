declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    JIMENG_SERVICE_URL?: string;
    JIMENG_SERVICE_TOKEN?: string;
  }
}
