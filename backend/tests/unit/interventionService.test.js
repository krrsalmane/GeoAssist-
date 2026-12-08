import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import Intervention from '../../src/models/Intervention.js';
import * as interventionService from '../../src/services/interventionService.js';


const makeTechnician = (overrides = {}) => ({
  _id: new mongoose.Types.ObjectId(),
  isAvailable: true,
  location: { type: 'Point', coordinates: [-7.5898, 33.5731] },
  ...overrides,
});

const interventionId = new mongoose.Types.ObjectId().toString();

afterEach(() => {
  jest.restoreAllMocks(); 
});

describe('takeCharge', () => {
  
  it('prépare la mise à jour du statut, du technicien et de l\'historique', async () => {
    const tech = makeTechnician();

    jest.spyOn(Intervention, 'exists').mockResolvedValue(null); 
    const updateSpy = jest
      .spyOn(Intervention, 'findOneAndUpdate')
      .mockResolvedValue({ status: 'affectee' });

    await interventionService.takeCharge(tech, interventionId, 10);

    const [filter, update] = updateSpy.mock.calls[0];

    expect(filter.status).toBe('a_prendre_en_charge');

    expect(update.$set).toEqual({ status: 'affectee', technicien: tech._id });

    expect(update.$push.history).toEqual(
      expect.objectContaining({ status: 'affectee', actor: tech._id })
    );
  });

  
  it.each([
    ['est indisponible', { isAvailable: false }, null, 403],
    ['a déjà une mission active', {}, { _id: 'mission-active' }, 409],
  ])('refuse un technicien qui %s', async (_label, techOverrides, activeMission, expectedStatus) => {
    const tech = makeTechnician(techOverrides);

    jest.spyOn(Intervention, 'exists').mockResolvedValue(activeMission);
    const updateSpy = jest.spyOn(Intervention, 'findOneAndUpdate');

    await expect(interventionService.takeCharge(tech, interventionId, 10)).rejects.toMatchObject({
      status: expectedStatus,
    });

    
    expect(updateSpy).not.toHaveBeenCalled();
  });
});

describe('changeStatus', () => {
  
  it('refuse de terminer une intervention encore au statut affectee', async () => {
    const tech = makeTechnician();

    jest.spyOn(Intervention, 'findById').mockResolvedValue({
      status: 'affectee',
      technicien: tech._id, 
    });
    const updateSpy = jest.spyOn(Intervention, 'findOneAndUpdate');

    await expect(
      interventionService.changeStatus(tech, interventionId, 'terminee')
    ).rejects.toMatchObject({ status: 409 });

    expect(updateSpy).not.toHaveBeenCalled();
  });
});