import type { Report, ReportStatus, User } from '@prisma/client';
import { timeAgo } from '../utils/time-ago';

/** Field author/timeAgo/title/description/status/isMine sama dengan ParkingReport.kt di Android. */
export interface ReportResponse {
  id: number;
  author: string;
  timeAgo: string;
  title: string;
  description: string;
  status: 'Menunggu' | 'Diproses' | 'Selesai';
  isMine: boolean;
  imageUrl: string | null;
  createdAt: string;
}

export interface ReportListResponse {
  total: number;
  reports: ReportResponse[];
}

const STATUS_LABEL: Record<ReportStatus, ReportResponse['status']> = {
  MENUNGGU: 'Menunggu',
  DIPROSES: 'Diproses',
  SELESAI: 'Selesai',
};

export function toReportResponse(
  r: Report & { user: Pick<User, 'fullName'> },
  currentUserId: number,
  baseUrl: string,
): ReportResponse {
  return {
    id: r.id,
    author: r.user.fullName,
    timeAgo: timeAgo(r.createdAt),
    title: r.title,
    description: r.description,
    status: STATUS_LABEL[r.status],
    isMine: r.userId === currentUserId,
    imageUrl: r.imageUrl ? `${baseUrl}${r.imageUrl}` : null,
    createdAt: r.createdAt.toISOString(),
  };
}
