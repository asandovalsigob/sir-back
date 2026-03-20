import { Test, TestingModule } from '@nestjs/testing';
import { InfraccionesSIRController } from './infracciones-sir.controller';

describe('InfraccionesController', () => {
  let controller: InfraccionesSIRController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InfraccionesSIRController],
    }).compile();

    controller = module.get<InfraccionesSIRController>(InfraccionesSIRController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
