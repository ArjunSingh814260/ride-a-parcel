import type mongoose from "mongoose";

export interface IVehicle {
  riderId: mongoose.Types.ObjectId;
  category: string;
  brand: string;
  model: string;
  color: string;
  registrationNumber: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateVehicleInput = {
  category: string;
  brand: string;
  model: string;
  color: string;
  registrationNumber: string;
  confirmation: true;
};

export type UpdateVehicleInput = {
  category?: string;
  brand?: string;
  model?: string;
  color?: string;
};

export type VehicleLean = IVehicle & { _id: mongoose.Types.ObjectId };

