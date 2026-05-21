import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorResponse } from '../models';

function parseErrorBody(
  body: unknown
): ApiErrorResponse | string | null {
  if (body == null) {
    return null;
  }
  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (!trimmed) {
      return null;
    }
    try {
      return JSON.parse(trimmed) as ApiErrorResponse;
    } catch {
      return trimmed;
    }
  }
  if (typeof body === 'object') {
    return body as ApiErrorResponse;
  }
  return null;
}

export function extractApiErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Sunucuya bağlanılamadı. Backend\'in 8085 portunda çalıştığından emin olun.';
  }

  const parsed = parseErrorBody(error.error);

  if (typeof parsed === 'string') {
    return parsed;
  }

  if (parsed && typeof parsed === 'object') {
    if (parsed.message && parsed.message !== 'Validation Error') {
      return parsed.message;
    }
    if (parsed.details) {
      const first = Object.values(parsed.details)[0];
      if (first) {
        return first;
      }
    }
    if (parsed.message === 'Validation Error' && parsed.details) {
      const first = Object.values(parsed.details)[0];
      if (first) return first;
    }
  }

  if (error.status === 401) {
    return 'E-posta veya şifre hatalı.';
  }

  if (error.status === 400) {
    return 'Girdiğiniz bilgiler geçersiz. Lütfen kontrol edin.';
  }

  if (error.status === 409) {
    return 'Bu e-posta adresi zaten kayıtlı.';
  }

  if (error.status === 500) {
    return 'Sunucu hatası. E-posta zaten kayıtlı olabilir veya backend loglarını kontrol edin.';
  }

  return `İşlem başarısız (HTTP ${error.status}). Lütfen tekrar deneyin.`;
}
