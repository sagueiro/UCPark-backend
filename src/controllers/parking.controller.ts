import type { Request, Response } from 'express';
import * as parkingService from '../services/parking.service';
import { toSlotDto, toSlotResponse } from '../models/parking.response';

/** GET /api/slots -> List<ParkingSlotDTO> (dipakai ParkingAPI.kt) */
export async function androidSlots(_req: Request, res: Response) {
  const slots = await parkingService.listSlots();
  res.json(slots.map(toSlotDto));
}

export async function summary(_req: Request, res: Response) {
  res.json(await parkingService.getSummary());
}

export async function sectors(_req: Request, res: Response) {
  res.json((await parkingService.getSummary()).sectors);
}

export async function slots(req: Request, res: Response) {
  const list = await parkingService.listSlots(req.query as parkingService.SlotFilter);
  res.json({
    total: list.length,
    available: list.filter((s) => !s.isOccupied).length,
    occupied: list.filter((s) => s.isOccupied).length,
    slots: list.map(toSlotResponse),
  });
}

export async function slot(req: Request, res: Response) {
  res.json(toSlotResponse(await parkingService.getSlot(req.params.code.toUpperCase())));
}

export async function updateSlot(req: Request, res: Response) {
  const updated = await parkingService.setOccupied(req.params.code.toUpperCase(), req.body.isOccupied);
  res.json(toSlotResponse(updated));
}

export async function toggleSlot(req: Request, res: Response) {
  res.json(toSlotResponse(await parkingService.toggle(req.params.code.toUpperCase())));
}
