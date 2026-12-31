export const APP_STUDENT_HOME = "/aluno";
export const APP_STUDENT_LOGIN = "/aluno/entrar";
export const APP_STUDENT_BFF = "/aluno/bff";

export function companyLogoPath(photoVersion: string | null): string | null {
  return photoVersion ? `${APP_STUDENT_BFF}/logo?v=${photoVersion}` : null;
}
