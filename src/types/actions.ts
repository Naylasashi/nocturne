export type FieldErrors = Record<string, string>;

export type ActionResult<T = undefined> =
  | {
      ok: true;
      message: string;
      data?: T;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: FieldErrors;
    };

export interface UploadResponse {
  ok: boolean;
  url?: string;
  error?: string;
}
