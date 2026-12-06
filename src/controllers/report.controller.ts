import fs from 'node:fs/promises';
import type { Request, Response } from 'express';
import * as reportService from '../services/report.service';
import { toReportResponse } from '../models/report.response';
import { HttpError } from '../utils/http-error';
import { createReportSchema } from '../validations/report.validation';

const baseUrl = (req: Request) => `${req.protocol}://${req.get('host')}`;

export async function list(req: Request, res: Response) {
  const reports = await reportService.listReports();
  res.json({
    total: reports.length,
    reports: reports.map((r) => toReportResponse(r, req.user!.id, baseUrl(req))),
  });
}

export async function detail(req: Request, res: Response) {
  const r = await reportService.getReport(Number(req.params.id));
  res.json(toReportResponse(r, req.user!.id, baseUrl(req)));
}

export async function create(req: Request, res: Response) {
  const parsed = createReportSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    if (req.file) await fs.unlink(req.file.path).catch(() => undefined); // buang gambar yatim
    const issues = parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw new HttpError(400, issues[0].message, issues);
  }
  const r = await reportService.createReport({
    ...parsed.data,
    imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
    userId: req.user!.id,
  });
  res.status(201).json(toReportResponse(r, req.user!.id, baseUrl(req)));
}

export async function updateStatus(req: Request, res: Response) {
  const r = await reportService.updateStatus(Number(req.params.id), req.body.status);
  res.json(toReportResponse(r, req.user!.id, baseUrl(req)));
}

export async function remove(req: Request, res: Response) {
  await reportService.deleteReport(Number(req.params.id), req.user!);
  res.status(204).send();
}
